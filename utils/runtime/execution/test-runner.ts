/**
 * 测试步骤执行器。
 *
 * 只负责顺序、短路、cleanup 语义和流量会话的惰性创建；不持有 DUT 或拓扑资源。
 */
import type { TrafficSession } from "../traffic/session";

export type StepKind = "setup" | "cleanup" | "traffic" | "check" | "wait";

export interface StepContext {
  traffic?: TrafficSession;
}

export interface TestStep {
  readonly kind: StepKind;
  run(ctx: StepContext): Promise<boolean> | boolean;
}

export interface TestRunnerOptions {
  /** 第一次遇到 traffic 步骤时创建并初始化 TrafficSession。 */
  ensureTraffic: () => Promise<TrafficSession>;
  /** 返回 true 时，在失败后立即中止后续步骤（用于 PRESERVE_SCENE）。 */
  shouldStop?: () => boolean;
}

export class TestRunner {
  private result = true;

  /** 重置结果，供一次新的 startTest() 使用。 */
  reset(): void {
    this.result = true;
  }

  /** 执行全部步骤；返回整体结果。 */
  async run(
    steps: readonly TestStep[],
    options: TestRunnerOptions,
  ): Promise<boolean> {
    const ctx: StepContext = {};
    this.result = true;

    for (const step of steps) {
      if (this.result === false && options.shouldStop?.() === true) {
        break;
      }

      if (step.kind === "cleanup") {
        const ok = await step.run(ctx);
        if (ok === false) this.result = false;
        continue;
      }

      if (!this.result) continue;

      if (step.kind === "traffic" && ctx.traffic === undefined) {
        try {
          ctx.traffic = await options.ensureTraffic();
        } catch (err) {
          console.error("TrafficSession init or port_reserve error:", err);
          this.result = false;
          continue;
        }
      }

      const ok = await step.run(ctx);
      this.result = Boolean(ok) && this.result;
    }

    return this.result;
  }

  /** 最近一次 run() 的整体结果。 */
  getResult(): boolean {
    return this.result;
  }
}
