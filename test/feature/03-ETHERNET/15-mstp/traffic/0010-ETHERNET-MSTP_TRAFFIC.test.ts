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

test("MSTP 健康双链路环境中阻塞冗余链路并正常转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "spanning-tree mode mstp",
    "spanning-tree enable",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    "spanning-tree mode mstp",
    "spanning-tree enable",
    "end",
  ]);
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

  testHelper.ExecRetMatchDutA("show spanning-tree", "Spanning Tree Enabled");

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.1.0.1", dst: "10.2.0.1" });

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
    "spanning-tree mode rstp",
    "no spanning-tree enable",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "spanning-tree mode rstp",
    "no spanning-tree enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
