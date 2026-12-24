/**
 * http-stream-linux 抓包生命周期。
 *
 * 新 API 只提供 pcap 下载，没有 ResetParser / ReadByIndex：
 * - 每次 startCapture 都删除旧 capture 再新建，保证从空缓冲开始；
 * - readCapture 只在 capture 停止后下载 pcap，遇到 409 会等待状态收敛；
 * - 资源以 auto-test-capture-* 命名，init 时清理遗留 capture。
 */

import type {
  BackendEndpoint,
  CapturedPacket,
} from "../../../contracts/traffic-backend";
import type { HttpStreamLinuxSettings } from "./settings";
import type { HttpStreamLinuxClient } from "./client";
import { HttpStreamLinuxError } from "./errors";
import { parsePcapFrames } from "../codec/pcap";
import type { HttpStreamLinuxCapture } from "./types";

interface CaptureRef {
  id: string;
  name: string;
}

const STALE_PREFIX = "auto-test-capture-";

export class CaptureManager {
  private readonly captures = new Map<string, CaptureRef>();
  private seq = 0;

  constructor(
    private readonly client: HttpStreamLinuxClient,
    private readonly settings: HttpStreamLinuxSettings,
  ) {}

  async start(port: BackendEndpoint): Promise<void> {
    const previous = this.captures.get(port.address);
    if (previous) {
      await this.remove(previous);
      this.captures.delete(port.address);
    }

    const name = `${STALE_PREFIX}${safeName(port.address)}-${Date.now().toString(36)}-${++this.seq}`;
    const created = await this.client.post<HttpStreamLinuxCapture>(
      "/captures",
      {
        name,
        portId: port.address,
        limits: {
          maxFrames: this.settings.capture.maxFrames,
          maxBytes: this.settings.capture.maxBytes,
          snaplen: this.settings.capture.snaplen,
        },
        bufferMode: this.settings.capture.bufferMode,
      },
      { idempotencyKey: name },
    );
    if (!created?.id) {
      throw new Error("[http-stream-linux] POST /captures 未返回 capture id");
    }

    this.captures.set(port.address, { id: created.id, name });
    await this.client.post(`/captures/${created.id}/start`);
    await this.waitRunning(created.id, port.address);
    if (this.settings.debug) {
      console.log(
        `[http-stream-linux] capture ${created.id} started on ${port.address}`,
      );
    }
  }

  async stop(port: BackendEndpoint): Promise<void> {
    const ref = this.captures.get(port.address);
    if (!ref) return;

    try {
      await this.client.post(`/captures/${ref.id}/stop`);
    } catch (error) {
      if (!isMissingOrConflict(error)) throw error;
    }
    await this.waitStopped(ref.id, port.address);
    if (this.settings.debug) {
      console.log(
        `[http-stream-linux] capture ${ref.id} stopped on ${port.address}`,
      );
    }
  }

  async read(port: BackendEndpoint): Promise<CapturedPacket[]> {
    const ref = this.captures.get(port.address);
    if (!ref) return [];

    // 文档：capture 仍在 running 时下载返回 409。保持旧语义：
    // readCapture 被单独调用时也先停止抓包，再下载。
    await this.stop(port);
    try {
      const buffer = await this.downloadWithRetry(ref.id, port.address);
      return parsePcapFrames(buffer);
    } catch (error) {
      // 空 capture 的 download：404（资源已消失）或 504 E_TIMEOUT（"capture 没有任何帧"）。
      // 资源仍然存在时按“没有抓到包”处理，而不是抛异常。
      if (error instanceof HttpStreamLinuxError && isEmptyCapture(error)) {
        const current = await this.get(ref.id);
        if (current) {
          if (this.settings.debug) {
            console.log(
              `[http-stream-linux] capture ${ref.id} is empty on ${port.address}`,
            );
          }
          return [];
        }
      }
      throw error;
    }
  }

  async release(port: BackendEndpoint): Promise<void> {
    const ref = this.captures.get(port.address);
    if (!ref) return;
    try {
      await this.stop(port);
    } catch {
      // capture 可能已经停止
    }
    await this.remove(ref);
    this.captures.delete(port.address);
  }

  async closeAll(): Promise<void> {
    for (const ref of Array.from(this.captures.values())) {
      try {
        await this.remove(ref);
      } catch {
        // best-effort
      }
    }
    this.captures.clear();
  }

  /** 清理上一次进程遗留的 auto-test capture（capture 线程可能占用端口） */
  async cleanupStale(): Promise<void> {
    try {
      const configs =
        await this.client.listAll<HttpStreamLinuxCapture>("/captures");
      for (const config of configs) {
        if (!String(config.name ?? "").startsWith(STALE_PREFIX)) continue;
        await this.remove({ id: config.id, name: String(config.name) });
      }
    } catch (error) {
      if (this.settings.debug) {
        console.warn(
          "[http-stream-linux] cleanup stale captures failed:",
          error,
        );
      }
    }
    this.captures.clear();
  }

  private async remove(ref: CaptureRef): Promise<void> {
    const current = await this.get(ref.id);
    if (current?.state === "running") {
      try {
        await this.client.post(`/captures/${ref.id}/stop`);
      } catch (error) {
        if (!isMissingOrConflict(error)) throw error;
      }
      await this.waitStopped(ref.id, ref.name);
    }
    try {
      await this.client.delete(`/captures/${ref.id}`);
    } catch (error) {
      if (!isMissingOrConflict(error)) throw error;
    }
  }

  private async get(id: string): Promise<HttpStreamLinuxCapture | undefined> {
    try {
      return await this.client.get<HttpStreamLinuxCapture>(`/captures/${id}`);
    } catch (error) {
      if (error instanceof HttpStreamLinuxError && error.status === 404)
        return undefined;
      throw error;
    }
  }

  private async waitStopped(id: string, label: string): Promise<void> {
    const deadline = Date.now() + 5_000;
    while (Date.now() < deadline) {
      const current = await this.get(id);
      if (!current || current.state !== "running") return;
      await sleep(50);
    }
    if (this.settings.debug) {
      console.warn(
        `[http-stream-linux] capture ${id} (${label}) still running after stop`,
      );
    }
  }

  private async waitRunning(id: string, label: string): Promise<void> {
    const deadline = Date.now() + 3_000;
    while (Date.now() < deadline) {
      const current = await this.get(id);
      if (!current || current.state === "running") return;
      if (current.state === "completed") return;
      await sleep(50);
    }
    if (this.settings.debug) {
      console.warn(
        `[http-stream-linux] capture ${id} (${label}) not running yet`,
      );
    }
  }

  private async downloadWithRetry(id: string, label: string): Promise<Buffer> {
    const deadline = Date.now() + 5_000;
    for (;;) {
      try {
        return await this.client.download(`/captures/${id}/download`);
      } catch (error) {
        const conflict =
          error instanceof HttpStreamLinuxError && error.status === 409;
        if (!conflict || Date.now() >= deadline) throw error;
        if (this.settings.debug) {
          console.warn(
            `[http-stream-linux] capture ${id} (${label}) not ready, retry`,
          );
        }
        await sleep(50);
      }
    }
  }
}

function safeName(value: string): string {
  return value.replace(/[^a-zA-Z0-9_.-]/g, "_");
}

function isMissingOrConflict(error: unknown): boolean {
  return (
    error instanceof HttpStreamLinuxError &&
    (error.status === 404 || error.status === 409)
  );
}

function isEmptyCapture(error: HttpStreamLinuxError): boolean {
  return (
    error.status === 404 || (error.status === 504 && error.code === "E_TIMEOUT")
  );
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
