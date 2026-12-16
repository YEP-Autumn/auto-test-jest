import {
  Actuator,
  CleanConfig,
  DutHandle,
  ExecConfig,
  ExecCustom,
  ExecRetMatch,
  PacketChecker,
  PacketCheckParam,
  PacketSender,
  PacketSendParam,
  ReadyCheck,
  replaceCmdTemplate,
  replaceCmdTemplates,
  Sleep,
  StartCapture,
  StopStream,
  toRegExp,
} from "./actions/index";
import { Config } from "./config/index";
import { TopoBackendConfig } from "./config/topo";
import { Dut } from "../adapters/device/dut";
import { TopoApi } from "../adapters/topology/api";
import type { StreamPort } from "../domain/traffic/stream-port";
import { TopoLinks } from "../domain/topology/model";
import { DutIdx } from "../domain/topology/dut";
import { TestRunner, TestStep } from "./execution/test-runner";
import { DutPool } from "./resources/dut-pool";
import { TopologyResource } from "./resources/topology-resource";
import { TrafficResource } from "./resources/traffic-resource";

export { DutIdx };

export let DeviceARouteMac: string;
export let DeviceBRouteMac: string;
export let DeviceCRouteMac: string;
export let DeviceDRouteMac: string;

/** `TestHelper.init()` 的可选参数 */
export interface TestHelperInitOptions {
  /**
   * 显式指定 init 阶段需要连接的 DUT。
   *
   * 省略时会根据传入拓扑的 `dutNames` 自动推导；没有拓扑或手工构造的
   * `TopoLinks`（无 `dutNames`）则不在 init 阶段连接，等用例真正用到时再连。
   */
  duts?: DutIdx[];
}

/**
 * TestHelper 的可替换依赖。
 *
 * 默认全部使用真实实现；单元测试或特殊环境可以注入假对象。
 */
export interface TestHelperOptions {
  dutPool?: DutPool;
  topology?: TopologyResource;
  traffic?: TrafficResource;
  runner?: TestRunner;
}

export class TestHelper {
  private steps: TestStep[] = [];
  private topo: TopoLinks | undefined;
  private _inner_debug_preserve_scene_when_failed: boolean = false;

  private readonly dutPool: DutPool;
  private readonly topologyResource: TopologyResource;
  private readonly trafficResource: TrafficResource;
  private readonly runner: TestRunner;

  constructor(topo?: TopoLinks, options: TestHelperOptions = {}) {
    this.topo = topo;
    this.dutPool =
      options.dutPool ??
      new DutPool({
        onConnected: (idx, dut) => this.cacheRouteMac(idx, dut),
      });
    this.topologyResource =
      options.topology ??
      new TopologyResource(
        new TopoApi({
          baseUrl: TopoBackendConfig.baseURL,
          loginURL: TopoBackendConfig.loginURL,
          username: TopoBackendConfig.username,
          password: TopoBackendConfig.password,
        }),
      );
    this.trafficResource = options.traffic ?? new TrafficResource();
    this.runner = options.runner ?? new TestRunner();

    // 调试开关：PRESERVE_SCENE=1 时，用例失败后保留拓扑与设备配置，便于现场排查。
    this._inner_debug_preserve_scene_when_failed =
      process.env.PRESERVE_SCENE == "1";
  }

  /**
   * 按索引获取 DUT；首次引用时按配置惰性创建（此时尚未建连）。
   *
   * 这样用例只需要声明「用到哪些设备」，真正的 Telnet/SSH 连接可以延后到
   * `startTest()`，从而避免连接 `Config.dut_list` 中未被本用例使用的设备。
   */
  private getDut(idx: DutIdx): Dut {
    return this.dutPool.get(idx);
  }

  /** 记录 A~D 的 route-mac（原有行为：仅给对应 DeviceXRouteMac 赋值）。 */
  private async cacheRouteMac(idx: DutIdx, dut: Dut) {
    if (idx > DutIdx.D) return;

    const route_mac = await dut.exec("show route-mac", true);
    const match = /\s+([0-9a-fA-F:.]+)/.exec(route_mac);
    const mac = match?.[1] || "";

    switch (idx) {
      case DutIdx.A:
        DeviceARouteMac = mac;
        break;
      case DutIdx.B:
        DeviceBRouteMac = mac;
        break;
      case DutIdx.C:
        DeviceCRouteMac = mac;
        break;
      case DutIdx.D:
        DeviceDRouteMac = mac;
        break;
    }
  }

  /** init 阶段需要预先连接的 DUT 下标：显式参数优先，否则按拓扑声明推导。 */
  private resolveInitDutIndexes(options: TestHelperInitOptions): DutIdx[] {
    if (options.duts) return [...new Set(options.duts)];

    const names = this.topo?.dutNames;
    if (!names) return [];

    return [
      ...new Set(
        names.map((name) => {
          const idx = DutIdx[name as keyof typeof DutIdx];
          if (typeof idx !== "number") {
            throw new Error(`拓扑声明了未知的 DUT 名称：${name}`);
          }
          return idx;
        }),
      ),
    ];
  }

  /**
   * 登录拓扑后端、连接本用例需要的 DUT、按需重建拓扑。
   *
   * 默认只连接拓扑声明中涉及到的设备（`TopoLinks.dutNames`）；其余设备
   * 在 `startTest()` 执行前按实际引用惰性连接。因此 `Config.dut_list`
   * 里多配的、当前脚本用不到的设备不会影响执行，即使它们不在线。
   */
  async init(options: TestHelperInitOptions = {}) {
    try {
      if (TopoBackendConfig.enabled) {
        await this.topologyResource.login();
      }

      for (const idx of this.resolveInitDutIndexes(options)) {
        await this.dutPool.connect(idx);
      }

      if (this.topo && TopoBackendConfig.enabled) {
        await this.topologyResource.ensure(this.topo, Config.defaultTopoName);
      }

      return this;
    } catch (err) {
      // init 是资源的唯一获取点，失败时在同一层归还，避免 open handle。
      await this.destroy();
      throw err;
    }
  }

  /**
   * 归还本实例持有的全部资源。
   *
   * 通过资源对象自身的幂等实现重复调用安全：重复调用不会重复释放，
   * 也不需要额外的 destroyed 标志。单个资源释放失败不阻断其它资源。
   */
  async destroy() {
    const tasks: Promise<unknown>[] = [
      this.dutPool.disconnectAll(),
      this.trafficResource.close(),
    ];
    if (
      this.topo &&
      this.topologyResource.id !== undefined &&
      !(
        this._inner_debug_preserve_scene_when_failed &&
        this.runner.getResult() == false
      )
    ) {
      tasks.push(this.topologyResource.remove());
    }

    this.steps = [];
    await Promise.allSettled(tasks);
  }

  async startTest() {
    this.runner.reset();
    this.trafficResource.resetCaptureState();

    // 只连接本用例真正引用到的设备；失败时直接抛出带设备信息的错误。
    await this.dutPool.connectMarked();

    try {
      await this.runner.run(this.steps, {
        ensureTraffic: () => this.trafficResource.ensureSession(),
        shouldStop: () => this._inner_debug_preserve_scene_when_failed,
      });
    } finally {
      this.steps = [];
    }

    return this;
  }

  result() {
    return this.runner.getResult();
  }

  /** 注册一个待执行步骤；真正的执行顺序与短路逻辑由 TestRunner 负责。 */
  private pushStep(step: Actuator, kind: TestStep["kind"]): void {
    this.steps.push({
      kind,
      run: (ctx) => step.start(ctx.traffic),
    });
  }

  /**
   * 记录本测试用到的逻辑端口。
   *
   * 对外只有 `StreamPort` 令牌；具体 provider/address 在 startTest 时由
   * `TrafficSession` 内部解析，测试用例不需要感知。
   */
  private registerStreamPort(streamPort: StreamPort): StreamPort {
    return this.trafficResource.register(streamPort);
  }

  startCapture(stream_port: StreamPort) {
    const port = this.registerStreamPort(stream_port);
    this.pushStep(new StartCapture(port), "traffic");
    return this;
  }

  addPktSender(packetSendParam: PacketSendParam) {
    const param: PacketSendParam = {
      ...packetSendParam,
      port: this.registerStreamPort(packetSendParam.port),
    };
    this.pushStep(new PacketSender(param), "traffic");
    return this;
  }

  stopStream(stream_port: StreamPort) {
    const port = this.registerStreamPort(stream_port);
    this.pushStep(new StopStream(port), "traffic");
    return this;
  }

  /**
   * 获取从startCapture开始到当前的所有报文，并进行报文校验。（会自动调用stopCapture）
   * @param packetCheckParam
   * @returns
   */
  addPktChecker(packetCheckParam: PacketCheckParam) {
    const param: PacketCheckParam = {
      ...packetCheckParam,
      port: this.registerStreamPort(packetCheckParam.port),
    };
    this.pushStep(new PacketChecker(param), "traffic");
    return this;
  }

  /** Exec Config */
  ExecConfigDut(idx: DutIdx, config: string[]) {
    const dut = this.getDut(idx);
    const cmds = replaceCmdTemplates([...config], dut);
    this.pushStep(new ExecConfig(dut, cmds), "setup");
    return this;
  }

  ExecConfigDutA(config: string[]) {
    return this.ExecConfigDut(DutIdx.A, config);
  }

  ExecConfigDutB(config: string[]) {
    return this.ExecConfigDut(DutIdx.B, config);
  }

  ExecConfigDutC(config: string[]) {
    return this.ExecConfigDut(DutIdx.C, config);
  }

  ExecConfigDutD(config: string[]) {
    return this.ExecConfigDut(DutIdx.D, config);
  }

  ExecConfigDutE(config: string[]) {
    return this.ExecConfigDut(DutIdx.E, config);
  }

  ExecConfigDutF(config: string[]) {
    return this.ExecConfigDut(DutIdx.F, config);
  }

  ExecConfigDutG(config: string[]) {
    return this.ExecConfigDut(DutIdx.G, config);
  }

  ExecConfigDutH(config: string[]) {
    return this.ExecConfigDut(DutIdx.H, config);
  }

  ExecConfigDutI(config: string[]) {
    return this.ExecConfigDut(DutIdx.I, config);
  }

  ExecConfigDutJ(config: string[]) {
    return this.ExecConfigDut(DutIdx.J, config);
  }

  ExecConfigDutK(config: string[]) {
    return this.ExecConfigDut(DutIdx.K, config);
  }

  ExecConfigDutL(config: string[]) {
    return this.ExecConfigDut(DutIdx.L, config);
  }

  /** Clean Config */
  CleanConfigDut(idx: DutIdx, config: string[], ignoreError: boolean = false) {
    const dut = this.getDut(idx);
    const cmds = replaceCmdTemplates([...config], dut);
    this.pushStep(new CleanConfig(dut, cmds, ignoreError), "cleanup");
    return this;
  }

  CleanConfigDutA(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.A, config, ignoreError);
  }

  CleanConfigDutB(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.B, config, ignoreError);
  }

  CleanConfigDutC(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.C, config, ignoreError);
  }

  CleanConfigDutD(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.D, config, ignoreError);
  }

  CleanConfigDutE(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.E, config, ignoreError);
  }

  CleanConfigDutF(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.F, config, ignoreError);
  }

  CleanConfigDutG(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.G, config, ignoreError);
  }

  CleanConfigDutH(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.H, config, ignoreError);
  }

  CleanConfigDutI(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.I, config, ignoreError);
  }

  CleanConfigDutJ(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.J, config, ignoreError);
  }

  CleanConfigDutK(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.K, config, ignoreError);
  }

  CleanConfigDutL(config: string[], ignoreError: boolean = false) {
    return this.CleanConfigDut(DutIdx.L, config, ignoreError);
  }

  /** Exec Match */
  ExecRetMatchDut(
    idx: DutIdx,
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    const dut = this.getDut(idx);
    const cmd = replaceCmdTemplate(config, dut);
    /** 统一成数组：命令只执行一次，输出同时对多条期望做 AND 校验 */
    const expects = (Array.isArray(expect) ? expect : [expect]).map((e) =>
      toRegExp(e, dut),
    );
    this.pushStep(new ExecRetMatch(dut, cmd, expects, notMatch), "check");
    return this;
  }

  ExecRetMatchDutA(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.A, config, expect, notMatch);
  }

  ExecRetMatchDutB(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.B, config, expect, notMatch);
  }

  ExecRetMatchDutC(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.C, config, expect, notMatch);
  }

  ExecRetMatchDutD(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.D, config, expect, notMatch);
  }

  ExecRetMatchDutE(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.E, config, expect, notMatch);
  }

  ExecRetMatchDutF(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.F, config, expect, notMatch);
  }

  ExecRetMatchDutG(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.G, config, expect, notMatch);
  }

  ExecRetMatchDutH(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.H, config, expect, notMatch);
  }

  ExecRetMatchDutI(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.I, config, expect, notMatch);
  }

  ExecRetMatchDutJ(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.J, config, expect, notMatch);
  }

  ExecRetMatchDutK(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.K, config, expect, notMatch);
  }

  ExecRetMatchDutL(
    config: string,
    expect: string | RegExp | (string | RegExp)[],
    notMatch: boolean = false,
  ) {
    return this.ExecRetMatchDut(DutIdx.L, config, expect, notMatch);
  }

  ReadyCheckDut(
    idx: DutIdx,
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    const dut = this.getDut(idx);
    const cmd = replaceCmdTemplate(config, dut);
    this.pushStep(
      new ReadyCheck(dut, cmd, toRegExp(expect, dut), timeout, notMatch),
      "check",
    );
    return this;
  }

  ReadyCheckDutA(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.A, config, expect, timeout, notMatch);
  }

  ReadyCheckDutB(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.B, config, expect, timeout, notMatch);
  }

  ReadyCheckDutC(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.C, config, expect, timeout, notMatch);
  }

  ReadyCheckDutD(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.D, config, expect, timeout, notMatch);
  }

  ReadyCheckDutE(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.E, config, expect, timeout, notMatch);
  }

  ReadyCheckDutF(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.F, config, expect, timeout, notMatch);
  }

  ReadyCheckDutG(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.G, config, expect, timeout, notMatch);
  }

  ReadyCheckDutH(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.H, config, expect, timeout, notMatch);
  }

  ReadyCheckDutI(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.I, config, expect, timeout, notMatch);
  }

  ReadyCheckDutJ(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.J, config, expect, timeout, notMatch);
  }

  ReadyCheckDutK(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.K, config, expect, timeout, notMatch);
  }

  ReadyCheckDutL(
    config: string,
    expect: string | RegExp,
    timeout: number = 30 * 1000,
    notMatch: boolean = false,
  ) {
    return this.ReadyCheckDut(DutIdx.L, config, expect, timeout, notMatch);
  }

  sleep(milliseconds: number) {
    this.pushStep(new Sleep(milliseconds), "wait");
    return this;
  }

  /**
   * Exec Custom Callback (Read-only or controlled operations)
   * The callback receives a safe `DutHandle` with port alias replacement.
   */
  ExecCustomDut(
    idx: DutIdx,
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    const dut = this.getDut(idx);
    this.pushStep(
      new ExecCustom(dut, cb, exec_clean),
      exec_clean ? "cleanup" : "setup",
    );
    return this;
  }

  ExecCustomDutA(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.A, cb, exec_clean);
  }

  ExecCustomDutB(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.B, cb, exec_clean);
  }

  ExecCustomDutC(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.C, cb, exec_clean);
  }

  ExecCustomDutD(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.D, cb, exec_clean);
  }

  ExecCustomDutE(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.E, cb, exec_clean);
  }

  ExecCustomDutF(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.F, cb, exec_clean);
  }

  ExecCustomDutG(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.G, cb, exec_clean);
  }

  ExecCustomDutH(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.H, cb, exec_clean);
  }

  ExecCustomDutI(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.I, cb, exec_clean);
  }

  ExecCustomDutJ(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.J, cb, exec_clean);
  }

  ExecCustomDutK(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.K, cb, exec_clean);
  }

  ExecCustomDutL(
    cb: (h: DutHandle) => Promise<boolean> | boolean,
    exec_clean: boolean = false,
  ) {
    return this.ExecCustomDut(DutIdx.L, cb, exec_clean);
  }
}
