import {
  BurstGapUnit,
  BurstRateUnit,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

let testHelper: TestHelper;

beforeEach(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.one_device_topo_links_type_1,
  ).init();
});

afterEach(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

type ShutdownCase = {
  type: "unicast" | "multicast" | "broadcast";
  mode: "level" | "pps";
  /** 非限速类型报文的目的 MAC，用于证明另一类流量不会触发 errdisable */
  baselineDst: string;
  /** 被限速类型报文的目的 MAC */
  limitedDst: string;
};

/**
 * storm-control action shutdown 的 type × mode 矩阵：
 *   unicast/multicast/broadcast × level/pps = 6 个场景。
 *
 * 原实现是 0010-0060 六个复制文件；这里用 test.each + 统一 fixture。
 * 0070/0080/0090 是“已处于风暴状态再开 shutdown”“关闭 shutdown 恢复”
 * 和“未达限速不 errdisable”三个特殊场景，仍保留为独立脚本。
 */
const cases: ShutdownCase[] = [
  {
    type: "unicast",
    mode: "level",
    baselineDst: "ff:ff:ff:ff:ff:ff",
    limitedDst: "0.0.2",
  },
  {
    type: "multicast",
    mode: "level",
    baselineDst: "0.0.2",
    limitedDst: "01:00:5e:00:00:01",
  },
  {
    type: "broadcast",
    mode: "level",
    baselineDst: "0.0.2",
    limitedDst: "ff:ff:ff:ff:ff:ff",
  },
  {
    type: "unicast",
    mode: "pps",
    baselineDst: "ff:ff:ff:ff:ff:ff",
    limitedDst: "0.0.2",
  },
  {
    type: "multicast",
    mode: "pps",
    baselineDst: "0.0.2",
    limitedDst: "01:00:5e:00:00:01",
  },
  {
    type: "broadcast",
    mode: "pps",
    baselineDst: "0.0.2",
    limitedDst: "ff:ff:ff:ff:ff:ff",
  },
];

function burstSender(dst: string) {
  return {
    packet: new PacketBuilder()
      .setEthernet({ src: "0.0.1", dst })
      .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" }),
    wait_for_completion: false,
    transmit_param: {
      mode: TransmitMode.BURST,
      param: {
        burst_count: 1000000,
        burst_size: 1,
        gap: 1,
        gap_unit: BurstGapUnit.NS,
        step_count: 1,
        rate: 100,
        rate_unit: BurstRateUnit.PERCENT,
      },
    },
  };
}

test.each(cases)(
  "接口配置 Storm Control shutdown action后，$type $mode 到达限速将导致接口errdisable",
  async ({ type, mode, baselineDst, limitedDst }) => {
    const rate = mode === "level" ? "0.01" : "1";

    testHelper.ExecConfigDutA([
      "configure terminal",
      `interface ${Port.A}`,
      `storm-control ${type} ${mode} ${rate}`,
      "storm-control action shutdown",
      "end",
    ]);

    testHelper.ReadyCheckDutA(
      `show interface ${Port.A}`,
      `Interface current state: UP`,
    );

    // 先发送非限速类型报文，校验不会导致接口 errdisable
    testHelper.addPktSender({
      port: StreamPort.A,
      ...burstSender(baselineDst),
    });
    testHelper.ExecRetMatchDutA(
      `show interface ${Port.A}`,
      "Error Disabled",
      true,
    );

    // 再发送限速类型报文，校验接口 errdisable
    testHelper.addPktSender({
      port: StreamPort.A,
      ...burstSender(limitedDst),
    });
    testHelper.ExecRetMatchDutA(`show interface ${Port.A}`, "Error Disabled");

    testHelper.CleanConfigDutA([
      "configure terminal",
      `interface ${Port.A}`,
      `no storm-control ${type}`,
      "no storm-control action",
      // 清除 errdisable 状态：仅删除 storm-control 不会自动恢复接口
      "shutdown",
      "no shutdown",
      "end",
    ]);

    await testHelper.startTest();
    expect(testHelper.result()).toBeTruthy();
  },
);
