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
test("GRE 隧道承载的 IPv4 流量可跨设备转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "interface tunnel1",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 10.0.12.2",
    "ip address 172.16.1.1/30",
    "exit",
    "ip route 192.168.20.0/24 172.16.1.2",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.20.1/24",
    "exit",
    "interface tunnel1",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 10.0.12.1",
    "ip address 172.16.1.2/30",
    "exit",
    "ip route 192.168.10.0/24 172.16.1.1",
    "arp 192.168.20.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 20,
  );
  testHelper.ReadyCheckDutB(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 20,
  );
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
    "no ip route 192.168.20.0/24 172.16.1.2",
    "no interface tunnel1",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no ip route 192.168.10.0/24 172.16.1.1",
    "no arp 192.168.20.10",
    "no interface tunnel1",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
