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
 *
 */
test("errdisable支持配置storm-control reason", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable recovery reason storm-control",
    "errdisable recovery interval 30",
    `interface ${Port.A}`,
    "storm-control unicast level 0.01",
    "storm-control action shutdown",
    "end",
  ]);

  // 再发送限速类型报文(unicast), 校验接口errdisable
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

  testHelper.sleep(1000 * 35);
  testHelper.ExecRetMatchDutA(
    `show interface ${Port.A}`,
    "Error Disabled",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable recovery interval",
    "no errdisable recovery reason storm-control",
    `interface ${Port.A}`,
    "no storm-control unicast",
    "no storm-control action",
    // 清除 errdisable 状态，避免影响后续用例
    "shutdown",
    "no shutdown",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
