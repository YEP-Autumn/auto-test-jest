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
import type {
  HttpStreamLinuxFlowTemplate,
  HttpStreamLinuxRun,
  HttpStreamLinuxStream,
} from "./types";

export interface RunRecord {
  runId: string;
  port: BackendEndpoint;
  frames: number;
  durationMs: number;
  templateId: string;
  streamId: string;
}

const RUN_DONE_STATES = new Set<TransmitState>(["stopped", "failed"]);

export const AUTO_TEST_TEMPLATE_PREFIX = "auto-test-tpl-";
export const AUTO_TEST_STREAM_PREFIX = "auto-test-str-";
export const AUTO_TEST_RUN_PREFIX = "auto-test-run-";

export class RunManager {
  private readonly runs = new Map<string, RunRecord>();
  private readonly byPort = new Map<string, string>();
  private readonly warnedStoppedRunGone = new Set<string>();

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
      if (!isRunStopGone(error)) throw error;
      this.warnRunStopGone(runId, "stop", error);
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

  /**
   * 清理上一次进程遗留的 auto-test Run / Stream / FlowTemplate。
   *
   * 顺序必须是：先 stop Run 并等待收敛，再删 Stream，最后删模板；
   * 否则 Stream 仍被 Run 引用、模板仍被 Stream 引用，删除会返回 409。
   * 中途任一步失败只记录日志，不影响本次 init 继续执行。
   */
  async cleanupStale(): Promise<void> {
    let staleStreams: HttpStreamLinuxStream[];
    try {
      const streams =
        await this.client.listAll<HttpStreamLinuxStream>("/streams");
      staleStreams = streams.filter((stream) =>
        String(stream.name ?? "").startsWith(AUTO_TEST_STREAM_PREFIX),
      );
    } catch (error) {
      if (this.settings.debug) {
        console.warn("[http-stream-linux] list stale streams failed:", error);
      }
      return;
    }
    if (staleStreams.length === 0) {
      await this.cleanupStaleTemplates();
      return;
    }

    const staleStreamIds = new Set(staleStreams.map((stream) => stream.id));
    try {
      const runs = await this.client.listAll<HttpStreamLinuxRun>("/runs");
      for (const run of runs) {
        const stale =
          String(run.name ?? "").startsWith(AUTO_TEST_RUN_PREFIX) ||
          (run.streamIds ?? []).some((id) => staleStreamIds.has(id));
        if (!stale) continue;
        try {
          await this.client.post(`/runs/${run.id}/stop`);
        } catch (error) {
          if (!isRunStopGone(error)) {
            if (this.settings.debug) {
              console.warn(
                `[http-stream-linux] stop stale run ${run.id} failed:`,
                error,
              );
            }
          } else {
            this.warnRunStopGone(run.id, "cleanup stale", error);
          }
        }
        try {
          await this.waitRunState(run.id, 5_000);
        } catch (error) {
          if (this.settings.debug) {
            console.warn(
              `[http-stream-linux] stale run ${run.id} did not converge:`,
              error,
            );
          }
        }
      }
    } catch (error) {
      if (this.settings.debug) {
        console.warn("[http-stream-linux] list stale runs failed:", error);
      }
    }

    for (const stream of staleStreams) {
      await this.deleteStream(stream.id);
    }
    await this.cleanupStaleTemplates();
  }

  private async cleanupStaleTemplates(): Promise<void> {
    try {
      const templates =
        await this.client.listAll<HttpStreamLinuxFlowTemplate>(
          "/flow-templates",
        );
      for (const template of templates) {
        if (String(template.name ?? "").startsWith(AUTO_TEST_TEMPLATE_PREFIX)) {
          await this.deleteTemplate(template.id);
        }
      }
    } catch (error) {
      if (this.settings.debug) {
        console.warn(
          "[http-stream-linux] cleanup stale templates failed:",
          error,
        );
      }
    }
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
          console.warn(
            `[http-stream-linux] reap run ${record.runId} failed:`,
            error,
          );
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
      throw new Error(
        `[http-stream-linux] run ${runId} finished with state failed`,
      );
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
    throw new Error(
      `[http-stream-linux] run ${runId} timeout (${timeoutMs}ms)`,
    );
  }

  private async finalize(record: RunRecord): Promise<void> {
    if (!this.runs.has(record.runId)) return;
    // 旧版本引擎自然结束后仍需 Stop 才会释放 run 槽位；新版本对已结束的 Run
    // 再次 Stop 可能返回 400 E_INVAL（没有这个 run），都按幂等处理。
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
      if (!isRunStopGone(error)) {
        if (this.settings.debug) {
          console.warn(`[http-stream-linux] stop run ${runId} failed:`, error);
        }
      } else {
        this.warnRunStopGone(runId, "finalize", error);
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

  /**
   * 服务端对已自然结束的 Run 再次 Stop 会返回 400 E_INVAL（没有这个 run）。
   * 这种情况按已停止处理后打印 warning，避免静默吞掉异常影响现场定位；
   * 同一 runId 只提示一次，且只告警、不影响后续清理和测试结果。
   *
   * 这里属于预期的幂等收敛，用 console.log 输出精简 warning；Jest 只给
   * console.warn/error 附加调用栈和代码框，console.warn 会刷出大量无关细节。
   */
  private warnRunStopGone(runId: string, phase: string, error: unknown): void {
    if (!isRunStopInvalidGone(error)) return;
    if (this.warnedStoppedRunGone.has(runId)) return;
    this.warnedStoppedRunGone.add(runId);
    const detail =
      error instanceof HttpStreamLinuxError
        ? (error.detail ?? error.message)
        : String(error);
    console.log(
      `[http-stream-linux][WARN] ${phase} run ${runId}: ` +
        `engine reports run already gone (${detail}), treat as stopped`,
    );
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

/**
 * Stop 一个已经自然结束的 Run 时，服务端可能返回 400 E_INVAL
 * （detail: "没有这个 run"），而 GET /runs/{id} 仍能读到 stopped 状态。
 * Stop 本身是幂等收敛操作，这类“引擎活动表中已不存在”的错误按已停止处理。
 */
function isRunStopInvalidGone(error: unknown): boolean {
  if (!(error instanceof HttpStreamLinuxError)) return false;
  if (error.status !== 400 || error.code !== "E_INVAL") return false;
  const detail = String(
    error.detail ?? error.problem?.detail ?? "",
  ).toLowerCase();
  return (
    detail.includes("没有这个 run") ||
    detail.includes("no such run") ||
    (detail.includes("run") &&
      (detail.includes("not found") || detail.includes("does not exist")))
  );
}

function isRunStopGone(error: unknown): boolean {
  return isMissingOrConflict(error) || isRunStopInvalidGone(error);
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
