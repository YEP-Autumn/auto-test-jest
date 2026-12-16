import { sleep } from "../../shared/base";

export interface Actuator {
  start(any?: any): any;
}

export class Sleep implements Actuator {
  private milliseconds: number;
  constructor(milliseconds: number) {
    this.milliseconds = milliseconds;
  }
  async start(): Promise<boolean> {
    await sleep(this.milliseconds);
    return true;
  }
}

/** 命令模板中的端口占位符，例如 `<PortA>` */
