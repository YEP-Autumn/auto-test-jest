/**
 * DUT 连接池。
 *
 * 负责按索引惰性创建 Dut、建立连接、记录本用例实际引用到的设备，以及断开连接。
 * 不负责动作编排、拓扑创建或流量会话；这些分别在 TestRunner / TopologyResource /
 * TrafficResource 中。
 */
import { Config } from "../config/index";
import { Dut } from "../../adapters/device/dut";
import { DutIdx } from "../../domain/topology/dut";

export interface DutPoolOptions {
  /**
   * 设备首次连接成功后回调，例如缓存 route-mac。
   * 通过回调注入，避免 DutPool 依赖测试用例级别的共享变量。
   */
  onConnected?: (idx: DutIdx, dut: Dut) => Promise<void> | void;
}

export class DutPool {
  private readonly duts: Dut[] = [];
  private readonly used = new Set<DutIdx>();
  private readonly connected = new Set<DutIdx>();
  private readonly pending = new Map<DutIdx, Promise<Dut>>();

  constructor(private readonly options: DutPoolOptions = {}) {}

  /** 按索引获取 Dut；首次引用时创建，并记录为“本用例使用过”。 */
  get(idx: DutIdx): Dut {
    this.used.add(idx);

    const existing = this.duts[idx];
    if (existing) return existing;

    const cfg = Config.dut_list[idx];
    if (!cfg) {
      throw new Error(
        `DUT ${DutIdx[idx]} 未配置（当前 Config.dut_list 长度=${Config.dut_list.length}）。` +
          `请检查 config/env/*.json 的 dut.mapping / dut.list 配置。`,
      );
    }

    const dut = new Dut(cfg, Config.default_cfg);
    this.duts[idx] = dut;
    return dut;
  }

  /**
   * 确保指定 DUT 已连接；并发调用复用同一个连接 Promise。
   *
   * 连接失败时抛出带逻辑名和 host 的错误，方便直接定位配置问题。
   */
  async connect(idx: DutIdx): Promise<Dut> {
    if (this.connected.has(idx)) return this.get(idx);

    let pending = this.pending.get(idx);
    if (!pending) {
      pending = this.createConnectTask(idx);
      this.pending.set(idx, pending);
    }
    return await pending;
  }

  /** 连接本用例注册动作时引用到的、但尚未连接的 DUT。 */
  async connectMarked(): Promise<void> {
    for (const idx of this.used) {
      if (this.connected.has(idx)) continue;
      await this.connect(idx);
    }
  }

  /** 断开全部已创建的 DUT 并清空状态；单个失败不阻断其它设备。 */
  async disconnectAll(): Promise<void> {
    const duts = this.duts.splice(0);
    this.used.clear();
    this.connected.clear();
    this.pending.clear();
    await Promise.allSettled(duts.map((dut) => dut.disconnect()));
  }

  private createConnectTask(idx: DutIdx): Promise<Dut> {
    return (async () => {
      const dut = this.get(idx);
      try {
        await dut.connect();
        this.connected.add(idx);
        await this.options.onConnected?.(idx, dut);
        return dut;
      } catch (err) {
        const host = Config.dut_list[idx]?.host ?? "unknown";
        const reason = err instanceof Error ? err.message : String(err);
        throw new Error(`DUT ${DutIdx[idx]}（${host}）连接失败：${reason}`);
      } finally {
        this.pending.delete(idx);
      }
    })();
  }
}
