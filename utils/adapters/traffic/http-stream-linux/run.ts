/**
 * http-stream-linux Run 生命周期、TransmitHandle 与临时资源清理。
 *
 * 新 API 的 stop/pause/resume 返回 202，Run 可能还在收敛；删除 Stream /
 * FlowTemplate 前必须等到 Run 进入 stopped/failed，否则会返回 409。
 */

import type {
  BackendEndpoint,
  TransmitHandle,
  TransmitState,
} from "../../../contracts/traffic-backend";
import type { HttpStreamLinuxSettings } from "./settings";
import type { HttpStreamLinuxClient } from "./client";
import { HttpStreamLinuxError } from "./errors";
import type { HttpStreamLinuxRun } from "./types";

export interface RunRecord {
  runId: string;
  port: BackendEndpoint;
  frames: number;
  durationMs: number;
  templateId: string;
  streamId: string;
}

const RUN_DONE_STATES = new Set<TransmitState>(["stopped", "failed"]);

export class RunManager {
  private readonly runs = new Map<string, RunRecord>();
  private readonly byPort = new Map<string, string>();

  constructor(
    private readonly client: HttpStreamLinuxClient,
    private readonly settings: HttpStreamLinuxSettings,
  ) {}

  add(record: RunRecord): void {
    this.runs.set(record.runId, record);
    this.byPort.set(record.port.address, record.runId);
  }

  createHandle(record: RunRecord): TransmitHandle {
    return {
      runId: record.runId,
      port: record.port,
      frames: record.frames,
      durationMs: record.durationMs,
      wait: (timeoutMs?: number) => this.waitRun(record.runId, timeoutMs),
      stop: () => this.stopRun(record.runId),
      state: async () => {
        const current = await this.get(record.runId);
        if (!current) {
          await this.finalize(record);
          return "stopped";
        }
        if (RUN_DONE_STATES.has(current.state)) {
          await this.finalize(record);
        }
        return current.state;
      },
    };
  }

  async stop(port: BackendEndpoint): Promise<void> {
    const runId = this.byPort.get(port.address);
    if (runId === undefined) return;
    await this.stopRun(runId);
  }

  private async stopRun(runId: string): Promise<void> {
    const record = this.runs.get(runId);
    if (!record) return;

    try {
      await this.client.post(`/runs/${runId}/stop`);
    } catch (error) {
      if (!isMissingOrConflict(error)) throw error;
    }

    try {
      await this.waitRunState(runId, 15_000);
    } finally {
      await this.finalize(record);
    }
  }

  async wait(port: BackendEndpoint, timeoutMs?: number): Promise<void> {
    const runId = this.byPort.get(port.address);
    if (runId === undefined) return;
    await this.waitRun(runId, timeoutMs);
  }

  async stopAll(): Promise<void> {
    for (const record of Array.from(this.runs.values())) {
      try {
        await this.stopRun(record.runId);
      } catch {
        // best-effort
      }
    }
    this.runs.clear();
    this.byPort.clear();
  }

  /** 回收已经自然结束但还没清理资源的 run */
  async reapCompleted(): Promise<void> {
    for (const record of Array.from(this.runs.values())) {
      try {
        const current = await this.get(record.runId);
        if (!current || RUN_DONE_STATES.has(current.state)) {
          await this.finalize(record);
        }
      } catch (error) {
        if (this.settings.debug) {
          console.warn(`[http-stream-linux] reap run ${record.runId} failed:`, error);
        }
      }
    }
  }

  private async waitRun(runId: string, timeoutMs?: number): Promise<void> {
    const record = this.runs.get(runId);
    if (!record) return;

    const limit = timeoutMs ?? Math.max(15_000, record.durationMs + 60_000);
    const state = await this.waitRunState(runId, limit);
    await this.finalize(record);
    if (state === "failed") {
      throw new Error(`[http-stream-linux] run ${runId} finished with state failed`);
    }
  }

  private async waitRunState(
    runId: string,
    timeoutMs: number,
  ): Promise<TransmitState> {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const current = await this.get(runId);
      if (!current) return "stopped";
      if (RUN_DONE_STATES.has(current.state)) return current.state;
      await sleep(100);
    }
    throw new Error(`[http-stream-linux] run ${runId} timeout (${timeoutMs}ms)`);
  }

  private async finalize(record: RunRecord): Promise<void> {
    if (!this.runs.has(record.runId)) return;
    // 自然结束后引擎 run 槽位仍需 Stop 才会释放（实测 10.10.10.51）。
    await this.releaseRun(record.runId);
    await this.deleteStream(record.streamId);
    await this.deleteTemplate(record.templateId);
    this.forget(record.runId);
    if (this.settings.debug) {
      console.log(`[http-stream-linux] run ${record.runId} cleaned up`);
    }
  }

  private async releaseRun(runId: string): Promise<void> {
    try {
      await this.client.post(`/runs/${runId}/stop`);
    } catch (error) {
      if (!isMissingOrConflict(error)) {
        if (this.settings.debug) {
          console.warn(`[http-stream-linux] stop run ${runId} failed:`, error);
        }
      }
    }
  }

  private async deleteStream(streamId: string): Promise<void> {
    await retryConflict(
      async () => {
        try {
          await this.client.delete(`/streams/${streamId}`);
        } catch (error) {
          if (!isMissingOrConflict(error)) throw error;
          if (isConflict(error)) throw error;
        }
      },
      this.settings.debug,
      `delete stream ${streamId}`,
    );
  }

  private async deleteTemplate(templateId: string): Promise<void> {
    await retryConflict(
      async () => {
        try {
          await this.client.delete(`/flow-templates/${templateId}`);
        } catch (error) {
          if (!isMissingOrConflict(error)) throw error;
          if (isConflict(error)) throw error;
        }
      },
      this.settings.debug,
      `delete template ${templateId}`,
    );
  }

  private async get(runId: string): Promise<HttpStreamLinuxRun | undefined> {
    try {
      return await this.client.get<HttpStreamLinuxRun>(`/runs/${runId}`);
    } catch (error) {
      if (error instanceof HttpStreamLinuxError && error.status === 404)
        return undefined;
      throw error;
    }
  }

  private forget(runId: string): void {
    const record = this.runs.get(runId);
    if (!record) return;
    this.runs.delete(runId);
    if (this.byPort.get(record.port.address) === runId) {
      this.byPort.delete(record.port.address);
    }
  }
}

function isConflict(error: unknown): boolean {
  return error instanceof HttpStreamLinuxError && error.status === 409;
}

function isMissingOrConflict(error: unknown): boolean {
  return (
    error instanceof HttpStreamLinuxError &&
    (error.status === 404 || error.status === 409)
  );
}

async function retryConflict(
  fn: () => Promise<void>,
  debug: boolean,
  label: string,
): Promise<void> {
  const deadline = Date.now() + 5_000;
  for (;;) {
    try {
      await fn();
      return;
    } catch (error) {
      if (!isConflict(error) || Date.now() >= deadline) {
        if (debug) console.warn(`[http-stream-linux] ${label} failed:`, error);
        return;
      }
      await sleep(100);
    }
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
