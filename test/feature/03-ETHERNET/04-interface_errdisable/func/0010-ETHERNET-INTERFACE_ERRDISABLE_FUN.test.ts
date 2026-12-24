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

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.one_device_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("风暴控制触发接口进入 Error Disabled 状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable recovery reason storm-control",
    "errdisable recovery interval 30",
    `interface ${Port.A}`,
    "storm-control unicast level 0.01",
    "storm-control action shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({ src: "0.0.1", dst: "0.0.2" })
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
  testHelper.ExecRetMatchDutA(`show interface ${Port.A}`, "Error Disabled");
  testHelper.ExecRetMatchDutA(
    "show errdisable recovery",
    "storm-control            Enabled",
  );

  testHelper.sleep(35000);
  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 20,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no storm-control unicast",
    "no storm-control action",
    // 清除 errdisable 状态：仅删除 storm-control 不会自动恢复接口
    "shutdown",
    "no shutdown",
    "exit",
    "no errdisable recovery reason storm-control",
    "no errdisable recovery interval",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
