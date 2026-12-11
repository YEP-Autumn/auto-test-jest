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
test("端口收到报文后动态学习源 MAC 并可由 clear 清除", async () => {
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 5 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet,
    expected_count: 5,
  });
  testHelper.sleep(1000);

  testHelper.ExecRetMatchDutA("show mac address-table address 0011.2233.4455", [
    "0011.2233.4455",
    new RegExp("dynamic", "i"),
    Port.A,
  ]);

  testHelper.ExecConfigDutA(["clear mac address-table dynamic"]);
  testHelper.sleep(1000);

  testHelper.ExecRetMatchDutA(
    "show mac address-table address 0011.2233.4455",
    "0011.2233.4455",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
