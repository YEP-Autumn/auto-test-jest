import {
  DeviceARouteMac,
  DeviceBRouteMac,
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

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortB <=> PortB--|        |
 *                          +--------+                   +--------+
 *
 */
test("IS-IS 双等代价链路形成 ECMP 并正常转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "ip router isis",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.1/24",
    "ip router isis",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "ip router isis",
    "exit",
    "router isis",
    "net 49.0001.0000.0000.0001.00",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.2.2/24",
    "ip router isis",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.3.2/24",
    "ip router isis",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.20.1/24",
    "ip router isis",
    "exit",
    "router isis",
    "net 49.0001.0000.0000.0002.00",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 120,
  );

  testHelper.ExecRetMatchDutA("show ip route 192.168.20.0/24", [
    "192.168.20.0/24",
    new RegExp("isis", "i"),
    "10.0.2.2",
    "10.0.3.2",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "arp 192.168.20.10 2.2.2",
    "end",
  ]);
  testHelper.ReadyCheckDutB("show ip arp", "192.168.20.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "192.168.20.10" });

  const expected = new PacketBuilder()
    .setEthernet({
      dst: "2.2.2",
      src: DeviceBRouteMac,
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "192.168.20.10" });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router isis",
    `interface ${Port.A}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router isis",
    "no arp 192.168.20.10",
    `interface ${Port.A}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip router isis",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
