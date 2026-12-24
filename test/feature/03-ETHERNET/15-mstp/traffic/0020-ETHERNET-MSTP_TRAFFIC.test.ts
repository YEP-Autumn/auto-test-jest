import {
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
    LinkConstraint.two_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("MSTP 链路故障后流量切换到备用链路继续转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "spanning-tree mode mstp",
    "spanning-tree enable",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    "spanning-tree mode mstp",
    "spanning-tree enable",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    `show spanning-tree interface ${Port.B}`,
    "State Forwarding",
    60_000,
  );
  testHelper.ReadyCheckDutB(
    `show spanning-tree interface ${Port.B}`,
    "State Forwarding",
    60_000,
  );
  testHelper.ReadyCheckDutA(
    `show spanning-tree interface ${Port.D}`,
    "State Forwarding",
    60_000,
  );
  testHelper.ReadyCheckDutB(
    `show spanning-tree interface ${Port.D}`,
    "State Forwarding",
    60_000,
  );

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4477",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.2", dst: "10.2.0.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "exit",
    "no spanning-tree enable",
    "spanning-tree mode rstp",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no spanning-tree enable",
    "spanning-tree mode rstp",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
