/**
 * stream-linux http-stream-linux HTTP/JSON 后端。
 *
 * 对应契约：docs/references/stream-linux/HTTP-API.md。
 *
 * 发送路径：
 *   PacketSpec -> FlowTemplate -> Stream -> Run
 *
 * 与旧 gRPC 后端的差异：
 * - 不再加载 proto，不再有 Result.code / gRPC metadata；
 * - Run 是异步 HTTP 资源，stop 返回 202，删除 Stream/模板前要等 Run 收敛；
 * - 抓包只能下载 pcap，没有 ReadByIndex / ResetParser。
 */

import type { PacketSpec } from "../../../domain/packet/model";
import {
  type BackendEndpoint,
  type CapturedPacket,
  type SendOptions,
  type TrafficBackend,
  type TransmitHandle,
} from "../../../contracts/traffic-backend";
import { HttpStreamLinuxClient } from "./client";
import type { HttpStreamLinuxSettings } from "./settings";
import { HttpStreamLinuxError } from "./errors";
import { CaptureManager } from "./capture";
import {
  AUTO_TEST_RUN_PREFIX,
  AUTO_TEST_STREAM_PREFIX,
  AUTO_TEST_TEMPLATE_PREFIX,
  RunManager,
} from "./run";
import { buildTemplate } from "./template";
import {
  buildStreamRequest,
  durationMsFromOptions,
  framesFromOptions,
} from "./stream";
import type {
  HttpStreamLinuxCapabilities,
  HttpStreamLinuxFlowTemplate,
  HttpStreamLinuxPort,
  HttpStreamLinuxRun,
  HttpStreamLinuxStream,
  HttpStreamLinuxSystemInfo,
} from "./types";

export class HttpStreamLinuxBackend implements TrafficBackend {
  readonly kind = "http-stream-linux-http";

  private readonly client: HttpStreamLinuxClient;
  private readonly captureManager: CaptureManager;
  private readonly runManager: RunManager;
  private initialized = false;
  private nameSeq = 0;

  /** GET /capabilities 返回的能力/限制，供测试侧做能力门禁 */
  public features: string[] = [];
  public limits: Record<string, number> = {};

  private readonly settings: HttpStreamLinuxSettings;

  constructor(settings: HttpStreamLinuxSettings) {
    this.settings = settings;
    this.client = new HttpStreamLinuxClient(settings);
    this.captureManager = new CaptureManager(this.client, settings);
    this.runManager = new RunManager(this.client, settings);
  }

  async init(): Promise<void> {
    if (this.initialized) return;

    let systemDetail = "";
    try {
      const system =
        await this.client.get<HttpStreamLinuxSystemInfo>("/system");
      systemDetail =
        (system?.name ? ` name=${system.name}` : "") +
        (system?.version ? ` version=${system.version}` : "");
      await this.client.get("/health/ready");

      try {
        const capabilities =
          await this.client.get<HttpStreamLinuxCapabilities>("/capabilities");
        this.features = (capabilities.backends ?? []).flatMap(
          (backend) => backend.features ?? [],
        );
        this.limits = Object.assign(
          {},
          ...(capabilities.backends ?? []).map(
            (backend) => backend.limits ?? {},
          ),
        );
      } catch (error) {
        console.warn("[http-stream-linux] GET /capabilities failed:", error);
      }

      this.initialized = true;
      console.log("[http-stream-linux] connected");
    } catch (error) {
      const featureDetail = this.features.length
        ? ` features=${this.features.join(",")}`
        : "";
      console.warn(
        `[http-stream-linux] connect ${this.settings.baseUrl} failed${systemDetail}${featureDetail}`,
        error,
      );
      throw error;
    }

    // 先清理上一次进程遗留的 Run/Stream/Template，再清理 capture：
    // 未停止的 Run 可能还在占用端口/抓包。
    await this.runManager.cleanupStale();
    await this.captureManager.cleanupStale();
  }

  async close(): Promise<void> {
    await this.runManager.stopAll();
    // 兜底回收：stopAll 中个别 delete 可能因 409 超时被放弃。
    await this.runManager.cleanupStale();
    await this.captureManager.closeAll();
    await this.captureManager.cleanupStale();
    this.initialized = false;
  }

  async reservePort(port: BackendEndpoint): Promise<void> {
    this.ensureInit();
    const path = `/ports/${encodeURIComponent(port.address)}`;

    let info: HttpStreamLinuxPort | undefined;
    try {
      info = await this.client.get<HttpStreamLinuxPort>(path);
    } catch (error) {
      if (!(error instanceof HttpStreamLinuxError && error.status === 404))
        throw error;
    }

    if (!info || info.dataPath === "closed") {
      info = await this.client.post<HttpStreamLinuxPort>(`${path}/open`);
    }
    // http-stream-linux 的 open 只打开数据面，adminState 仍是 down；必须再 online
    // 才能收发报文（实测 10.10.10.51 HTTP API）。
    if (info?.adminState === "down") {
      info = await this.client.post<HttpStreamLinuxPort>(`${path}/online`);
    }
    if (info?.dataPath && info.dataPath !== "open") {
      throw new Error(
        `[http-stream-linux] 端口 ${port.address} open 后 dataPath=${info.dataPath}`,
      );
    }
    if (info?.adminState && info.adminState !== "up") {
      throw new Error(
        `[http-stream-linux] 端口 ${port.address} online 后 adminState=${info.adminState}`,
      );
    }
  }

  async releasePort(port: BackendEndpoint): Promise<void> {
    this.ensureInit();
    try {
      await this.stopTransmit(port);
    } catch {
      // 没有运行中的流时忽略
    }

    await this.captureManager.release(port);
    const path = `/ports/${encodeURIComponent(port.address)}`;
    try {
      await this.client.post(`${path}/offline`);
    } catch (error) {
      if (!isMissingOrConflict(error)) throw error;
    }
    await closePortWithRetry(this.client, `${path}/close`);
  }

  async stopTransmit(port: BackendEndpoint): Promise<void> {
    this.ensureInit();
    await this.runManager.stop(port);
  }

  async waitTransmit(port: BackendEndpoint, timeoutMs?: number): Promise<void> {
    await this.runManager.wait(port, timeoutMs);
  }

  async startCapture(port: BackendEndpoint): Promise<void> {
    this.ensureInit();
    await this.captureManager.start(port);
  }

  async stopCapture(port: BackendEndpoint): Promise<void> {
    this.ensureInit();
    await this.captureManager.stop(port);
  }

  async readCapture(port: BackendEndpoint): Promise<CapturedPacket[]> {
    this.ensureInit();
    return this.captureManager.read(port);
  }

  async sendPacket(
    port: BackendEndpoint,
    packet: PacketSpec,
    options: SendOptions = {},
  ): Promise<void> {
    const handle = await this.startTransmit(port, packet, options);
    if (options.wait === true) {
      await handle.wait(options.timeoutMs);
    }
  }

  async startTransmit(
    port: BackendEndpoint,
    packet: PacketSpec,
    options: SendOptions = {},
  ): Promise<TransmitHandle> {
    this.ensureInit();
    await this.stopTransmit(port);
    await this.runManager.reapCompleted();

    const seq = ++this.nameSeq;
    const stamp = `${Date.now().toString(36)}-${seq}`;
    const templateName = `${AUTO_TEST_TEMPLATE_PREFIX}${stamp}`;
    const streamName = `${AUTO_TEST_STREAM_PREFIX}${stamp}`;

    let templateId: string | undefined;
    let streamId: string | undefined;

    try {
      const template = buildTemplate(packet, options, templateName);
      const createdTemplate =
        await this.client.post<HttpStreamLinuxFlowTemplate>(
          "/flow-templates",
          template.request,
          { idempotencyKey: templateName },
        );
      templateId = createdTemplate?.id;
      if (!templateId) {
        throw new Error(
          "[http-stream-linux] POST /flow-templates 未返回 template id",
        );
      }

      const streamRequest = buildStreamRequest(
        streamName,
        port.address,
        templateId,
        options,
      );
      const createdStream = await this.client.post<HttpStreamLinuxStream>(
        "/streams",
        streamRequest,
        { idempotencyKey: streamName },
      );
      streamId = createdStream?.id;
      if (!streamId) {
        throw new Error("[http-stream-linux] POST /streams 未返回 stream id");
      }

      const durationMs = durationMsFromOptions(options);
      const start = await this.client.post<{
        runId?: string;
        operationId?: string;
        run?: HttpStreamLinuxRun;
      }>(
        "/runs",
        {
          name: `${AUTO_TEST_RUN_PREFIX}${stamp}`,
          streamIds: [streamId],
          durationMs,
        },
        { idempotencyKey: `${AUTO_TEST_RUN_PREFIX}${stamp}` },
      );

      const runId = start?.runId ?? start?.run?.id;
      if (!runId) {
        throw new Error("[http-stream-linux] POST /runs 未返回 run id");
      }

      const record = {
        runId,
        port,
        frames: framesFromOptions(options),
        durationMs,
        templateId,
        streamId,
      };
      this.runManager.add(record);
      return this.runManager.createHandle(record);
    } catch (error) {
      await cleanupBestEffort(
        this.client,
        streamId,
        templateId,
        this.settings.debug,
      );
      throw error;
    }
  }

  private ensureInit(): void {
    if (!this.initialized) {
      throw new Error("[http-stream-linux] backend 未初始化，请先调用 init()");
    }
  }
}

async function cleanupBestEffort(
  client: HttpStreamLinuxClient,
  streamId: string | undefined,
  templateId: string | undefined,
  debug: boolean,
): Promise<void> {
  for (const [kind, id] of [
    ["streams", streamId],
    ["flow-templates", templateId],
  ] as const) {
    if (!id) continue;
    try {
      await client.delete(`/${kind}/${id}`);
    } catch (error) {
      if (debug) {
        console.warn(
          `[http-stream-linux] cleanup ${kind}/${id} failed:`,
          error,
        );
      }
    }
  }
}

function isMissingOrConflict(error: unknown): boolean {
  return (
    error instanceof HttpStreamLinuxError &&
    (error.status === 404 || error.status === 409)
  );
}

/**
 * Run Stop 后引擎释放端口可能稍滞后，close 会短暂返回 409。
 * 这里做有限重试，避免测试结束后端口残留为 open。
 */
async function closePortWithRetry(
  client: HttpStreamLinuxClient,
  path: string,
): Promise<void> {
  const deadline = Date.now() + 5_000;
  for (;;) {
    try {
      await client.post(path);
      return;
    } catch (error) {
      if (error instanceof HttpStreamLinuxError && error.status === 404) return;
      const retryable =
        error instanceof HttpStreamLinuxError && error.status === 409;
      if (!retryable || Date.now() >= deadline) throw error;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
}
