/**
 * 流量会话资源。
 *
 * 记录本用例用到的逻辑端口，并在第一次需要打流/抓包时创建 TrafficSession。
 * DUT 与拓扑生命周期不在这里处理。
 */
import type {
  StreamPort,
  TrafficPortId,
} from "../../domain/traffic/stream-port";
import { createTrafficSession } from "../create-session";
import type { TrafficSession } from "../traffic/session";

export type TrafficSessionFactory = () => TrafficSession;

export class TrafficResource {
  private readonly streamPorts = new Map<TrafficPortId, StreamPort>();
  private session?: TrafficSession;

  constructor(
    private readonly factory: TrafficSessionFactory = createTrafficSession,
  ) {}

  /** 记录逻辑端口；重复注册同一 id 时后者覆盖前者。 */
  register(port: StreamPort): StreamPort {
    this.streamPorts.set(port.id, port);
    return port;
  }

  /**
   * 确保流量会话已创建并完成端口预约。
   *
   * 与旧实现一致：会话对象在 init 前就保存下来，即使 init 失败也由 close()
   * 负责释放已经预约的端口。
   */
  async ensureSession(): Promise<TrafficSession> {
    if (this.session) return this.session;

    const session = this.factory();
    this.session = session;
    await session.init(this.streamPorts.values());
    return session;
  }

  /** 每个 test 开始前清空抓包启动标记；会话尚未创建时为空操作。 */
  resetCaptureState(): void {
    this.session?.resetCaptureState();
  }

  /** 释放端口并关闭后端；幂等。 */
  async close(): Promise<void> {
    const session = this.session;
    this.session = undefined;
    this.streamPorts.clear();
    if (session) {
      await session.close();
    }
  }
}
