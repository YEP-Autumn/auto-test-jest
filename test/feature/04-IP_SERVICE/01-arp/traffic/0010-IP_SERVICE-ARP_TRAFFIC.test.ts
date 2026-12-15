import {
  GreaterThan,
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
test("设备对 VLAN 接口地址的 ARP 请求返回 ARP 应答", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface vlan1",
    "ip address 10.0.0.1/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface vlan1",
    "Interface current state: UP",
    1000 * 10,
  );

  const request = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.0.0.2",
      hwdst: "0000.0000.0000",
      pdst: "10.0.0.1",
    });

  const reply = new PacketBuilder().setARP({
    op: 2,
    psrc: "10.0.0.1",
    pdst: "10.0.0.2",
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: request,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 3 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: reply,
    expected_count: GreaterThan(0),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "interface vlan1",
    "no ip address",
    "exit",
    "no interface vlan1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
