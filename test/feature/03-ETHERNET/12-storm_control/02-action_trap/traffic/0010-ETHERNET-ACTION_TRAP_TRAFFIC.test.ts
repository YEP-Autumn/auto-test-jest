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

jest.setTimeout(1000 * 60 * 10);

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

type StormTrapCase = {
  type: "unicast" | "multicast" | "broadcast";
  mode: "level" | "pps";
  direction: "Rising" | "Falling";
  dst: string;
  title: string;
};

/**
 * storm-control action trap 的字段矩阵：
 *   type × mode × direction = 3 × 2 × 2 = 12 个场景。
 *
 * 原实现是 12 个复制粘贴文件；这里用 test.each + 统一 fixture，
 * 文件只保留场景差异，避免模板漂移。
 */
const cases: StormTrapCase[] = [
  {
    type: "unicast",
    mode: "level",
    direction: "Rising",
    dst: "0.0.2",
    title:
      "接口配置 Storm Control trap action后，unicast level 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "unicast",
    mode: "level",
    direction: "Falling",
    dst: "0.0.2",
    title:
      "接口配置 Storm Control trap action后，unicast level 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
  {
    type: "multicast",
    mode: "level",
    direction: "Rising",
    dst: "01:00:5e:00:00:01",
    title:
      "接口配置 Storm Control trap action后，multicast level 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "multicast",
    mode: "level",
    direction: "Falling",
    dst: "01:00:5e:00:00:01",
    title:
      "接口配置 Storm Control trap action后，multicast level 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
  {
    type: "broadcast",
    mode: "level",
    direction: "Rising",
    dst: "ff:ff:ff:ff:ff:ff",
    title:
      "接口配置 Storm Control trap action后，broadcast level 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "broadcast",
    mode: "level",
    direction: "Falling",
    dst: "ff:ff:ff:ff:ff:ff",
    title:
      "接口配置 Storm Control trap action后，broadcast level 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
  {
    type: "unicast",
    mode: "pps",
    direction: "Rising",
    dst: "0.0.2",
    title:
      "接口配置 Storm Control trap action后，unicast pps 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "unicast",
    mode: "pps",
    direction: "Falling",
    dst: "0.0.2",
    title:
      "接口配置 Storm Control trap action后，unicast pps 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
  {
    type: "multicast",
    mode: "pps",
    direction: "Rising",
    dst: "01:00:5e:00:00:01",
    title:
      "接口配置 Storm Control trap action后，multicast pps 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "multicast",
    mode: "pps",
    direction: "Falling",
    dst: "01:00:5e:00:00:01",
    title:
      "接口配置 Storm Control trap action后，multicast pps 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
  {
    type: "broadcast",
    mode: "pps",
    direction: "Rising",
    dst: "ff:ff:ff:ff:ff:ff",
    title:
      "接口配置 Storm Control trap action后，broadcast pps 到达限速将触发SNMP Storm Control Rising Trap",
  },
  {
    type: "broadcast",
    mode: "pps",
    direction: "Falling",
    dst: "ff:ff:ff:ff:ff:ff",
    title:
      "接口配置 Storm Control trap action后，broadcast pps 限速恢复后将触发SNMP Storm Control Falling Trap",
  },
];

test.each(cases)("$title", async ({ type, mode, direction, dst }) => {
  const rate = mode === "level" ? "0.01" : "1";
  const trapValue =
    direction === "Rising"
      ? /^1\.3\.6\.1\.4\.1\.\d+\.5\.2\.1$/
      : /^1\.3\.6\.1\.4\.1\.\d+\.5\.2\.2$/;

  testHelper.ExecConfigDutA([
    "configure terminal",
    "snmp-server enable",
    "snmp-server community public read-only",
    "snmp-server usm-user admin authentication md5 admin123",
    "snmp-server notify notif1 tag trap1 trap",
    "snmp-server target-address targ1 param parm1 1.1.1.2 taglist trap1",
    "snmp-server target-params parm1 user admin security-model v3 message-processing v3 auth",
    // 社区 Trap 目标显式配置 version v2c，验证 v2c 与 v3 Trap。
    "snmp-server trap target-address 1.1.1.2 community public version v2c",
    ...(direction === "Falling"
      ? ["storm-control event timer interval 500"]
      : []),
    `interface ${Port.A}`,
    `storm-control ${type} ${mode} ${rate}`,
    "storm-control action trap",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "quit",
    "arp 1.1.1.2 1.1.12",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    `Interface current state: UP`,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    `Interface current state: UP`,
  );

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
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
  });

  testHelper.stopStream(StreamPort.A);

  if (direction === "Falling") {
    testHelper.sleep(1000 * 5);
  }

  // v2c 社区 Trap（version=1）
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setSNMP({
      version: 1,
      varbinds: [
        { oid: "1.3.6.1.2.1.1.3.0" },
        {
          oid: "1.3.6.1.6.3.1.1.4.1.0",
          value: trapValue,
        },
      ],
    }),
    expected_count: 1,
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setSNMP({
      version: 3,
      varbinds: [
        { oid: "1.3.6.1.2.1.1.3.0" },
        {
          oid: "1.3.6.1.6.3.1.1.4.1.0",
          value: trapValue,
        },
      ],
    }),
    expected_count: 1,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    ...(direction === "Falling"
      ? ["no storm-control event timer interval"]
      : []),
    "no snmp-server enable",
    "no snmp-server community public",
    "no snmp-server usm-user admin",
    "no snmp-server notify notif1",
    "no snmp-server trap target-address 1.1.1.2 community public",
    "no snmp-server target-params parm1",
    "no snmp-server target-address targ1",
    "no arp 1.1.1.2",
    `interface ${Port.A}`,
    `no storm-control ${type}`,
    "no storm-control action",
    "exit",
    `interface ${Port.B}`,
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
