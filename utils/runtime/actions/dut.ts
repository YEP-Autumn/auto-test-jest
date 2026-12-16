import { sleep } from "../../shared/base";
import type { PortName } from "../../domain/topology/ports";
import { Dut } from "../../adapters/device/dut";
import type { Actuator } from "./common";

export class ExecConfig implements Actuator {
  private conn: Dut;
  private config: string[];
  constructor(conn: Dut, config: string[]) {
    this.conn = conn;
    this.config = config;
  }
  async start(): Promise<boolean> {
    try {
      for (let i = 0; i < this.config.length; i++) {
        await this.conn.exec(this.config[i]);
      }
    } catch (e) {
      console.error("\x1b[31m" + e);
      await this.conn.safeExec("end");
      return false;
    }
    return true;
  }
}

export class CleanConfig implements Actuator {
  private conn: Dut;
  private config: string[];
  private ignoreError: boolean;
  constructor(conn: Dut, config: string[], ignoreError: boolean = false) {
    this.conn = conn;
    this.config = config;
    this.ignoreError = ignoreError;
  }
  async start(): Promise<boolean> {
    let result = true;
    for (let i = 0; i < this.config.length; i++) {
      try {
        await this.conn.exec(this.config[i]);
      } catch (error) {
        const message = String(error);
        /**
         * ignoreError 用于兜底清理：配置可能因前置条件不满足而未生效，
         * 此时清理命令报错不应影响用例结果。
         */
        if (this.ignoreError) {
          console.warn(
            `[CleanConfig] 忽略清理错误：${this.config[i]} -> ${message}`,
          );
          continue;
        }
        console.error(error);
        result = false;
      }
    }
    return result;
  }
}

export class ExecRetMatch implements Actuator {
  private conn: Dut;
  private config: string;
  private expects: RegExp[];
  private notMatch: boolean;

  /**
   * @param expect 期望的正则列表：命令只执行一次，输出对每条期望做 AND 校验。
   *               归一化（string / 单条 / 数组 -> RegExp[]）由 TestHelper 完成。
   */
  constructor(conn: Dut, config: string, expect: RegExp[], notMatch: boolean) {
    this.conn = conn;
    this.config = config;
    this.expects = expect;
    this.notMatch = notMatch;
  }

  async start(): Promise<boolean> {
    const result = await this.conn.safeExec(this.config);

    const failed = this.expects.filter((expect) => {
      /** 重置 lastIndex，避免带 /g、/y 标志的正则在多次 test 时状态残留 */
      expect.lastIndex = 0;
      const hit = expect.test(result);
      return this.notMatch ? hit : !hit;
    });

    const success = failed.length === 0;

    if (!success) {
      const detail = this.expects
        .map(
          (expect) =>
            `    ${failed.includes(expect) ? "[FAIL]" : "[ OK ]"} ${
              this.notMatch ? "must not match" : "must match"
            }: ${expect}`,
        )
        .join("\n");
      console.error(
        `ExecRetMatch failed:\n  Command: ${this.config}\n  IsNotMatch: ${this.notMatch}\n  Expect:\n${detail}\n  Output: ${result}`,
      );
    }

    return success;
  }
}

export class ReadyCheck implements Actuator {
  private conn: Dut;
  private config: string;
  private expect: RegExp;
  private timeout: number;
  private notMatch: boolean;

  constructor(
    conn: Dut,
    config: string,
    expect: RegExp,
    timeout: number,
    notMatch: boolean,
  ) {
    this.conn = conn;
    this.config = config;
    this.expect = expect;
    this.timeout = timeout;
    this.notMatch = notMatch;
  }

  async start(): Promise<boolean> {
    try {
      let retry_cnt = 0;
      let startTime = Date.now();
      while (Date.now() - startTime < this.timeout) {
        let result = await this.conn.safeExec(this.config);
        if (this.notMatch) {
          if (!this.expect.exec(result)) {
            return true;
          }
        } else {
          if (!!this.expect.exec(result)) {
            return true;
          }
        }

        console.log(
          `\nWaiting for condition: ${this.expect} retry cnt: ${++retry_cnt}...`,
        );

        await sleep(2000);
      }
    } catch (error) {
      console.error("Error: ", error);
      return false;
    }
    console.error("ReadyCheck Waiting timeout.");
    return false;
  }
}


const PORT_PLACEHOLDER = /<Port([A-F])>/g;

export function replaceCmdTemplate(configs: string, dut: Dut): string {
  return configs.replace(PORT_PLACEHOLDER, (_, name) =>
    dut.ports.require(name as PortName, `DUT（${dut.getHost()}）`),
  );
}

export function replaceCmdTemplates(configs: string[], dut: Dut): string[] {
  for (let i = 0; i < configs.length; i++) {
    configs[i] = replaceCmdTemplate(configs[i], dut);
  }

  return configs;
}

/**
 * 将期望值统一转换为 RegExp，并完成端口模板替换，明确“文本 vs 正则”语义：
 * - 传入 RegExp：按正则语义匹配（保留 flags）
 * - 传入 string：按纯文本语义匹配（自动转义元字符）
 */
export function toRegExp(expect: string | RegExp, dut: Dut): RegExp {
  if (expect instanceof RegExp) {
    return new RegExp(replaceCmdTemplate(expect.source, dut), expect.flags);
  }
  const escaped = replaceCmdTemplate(expect, dut).replace(
    /[.*+?^${}()|[\]\\]/g,
    "\\$&",
  );
  return new RegExp(escaped);
}

export class DutHandle {
  private conn: Dut;

  constructor(conn: Dut) {
    this.conn = conn;
  }

  async exec(command: string): Promise<string> {
    const cmd = replaceCmdTemplate(command, this.conn);
    return await this.conn.exec(cmd);
  }

  async safeExec(command: string): Promise<string> {
    const cmd = replaceCmdTemplate(command, this.conn);
    return await this.conn.safeExec(cmd);
  }

  /** Execute and return RegExp match result (with named groups if provided) */
  async match(
    command: string,
    expect: RegExp,
  ): Promise<RegExpExecArray | null> {
    const result = await this.safeExec(command);
    return expect.exec(result);
  }
}

/**
 * Actuator to run a user-provided callback with a safe DutHandle.
 * The callback returns boolean indicating success.
 */
export class ExecCustom implements Actuator {
  private conn: Dut;
  private cb: (h: DutHandle) => Promise<boolean> | boolean;
  private exec_clean: boolean;

  constructor(
    conn: Dut,
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    this.conn = conn;
    this.cb = cb;
    this.exec_clean = exec_clean;
  }

  async start(): Promise<boolean> {
    try {
      const handle = new DutHandle(this.conn);
      const ret = await this.cb(handle);
      return !!ret;
    } catch (e) {
      console.error("ExecCustom Error:", e);
      return false;
    }
  }

  public is_exec_clean() {
    return this.exec_clean;
  }
}

