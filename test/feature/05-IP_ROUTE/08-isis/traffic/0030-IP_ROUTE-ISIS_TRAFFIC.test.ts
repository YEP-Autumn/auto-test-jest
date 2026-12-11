import {
  DeviceARouteMac,
  DeviceCRouteMac,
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
    LinkConstraint.three_devices_topo_links_type_3,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                         +----------+                   +----------+
 * StreamPort.A <=> PortD--|   DUTA   |--PortA <=> PortA--|   DUTB   |
 *                         +-+-----+--+                   +----+-----+
 *                           |     |                           |
 *                         PortB PortC                       PortB
 *                           |     |                           |
 *                         PortB PortC                       PortA
 *                           |     |                           |
 *                         +-+-----+--+                   +----+-----+
 * StreamPort.B <=> PortD--|   DUTC   |-------------------|   ...    |
 *                         +----------+
 */
test("IS-IS 中间节点故障后 A 经直连链路继续转发到 C", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "ip router isis",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "ip router isis",
    "exit",
    `interface ${Port.C}`,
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
    "ip address 10.0.1.2/24",
    "ip router isis",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.4.2/24",
    "ip router isis",
    "exit",
    "router isis",
    "net 49.0001.0000.0000.0002.00",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.4.3/24",
    "ip router isis",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.2/24",
    "ip router isis",
    "exit",
    `interface ${Port.C}`,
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
    "net 49.0001.0000.0000.0003.00",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 120,
  );

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 192.168.20.0/24",
    "192.168.20.0/24",
    1000 * 90,
  );
  testHelper.ExecRetMatchDutA("show ip route 192.168.20.0/24", [
    "192.168.20.0/24",
    new RegExp("isis", "i"),
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    "arp 192.168.20.10 2.2.2",
    "end",
  ]);
  testHelper.ReadyCheckDutC("show ip arp", "192.168.20.10", 30_000);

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
      src: DeviceCRouteMac,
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
    `interface ${Port.C}`,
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
    `interface ${Port.A}`,
    "no shutdown",
    "no ip router isis",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip router isis",
    "no ip address",
    "switchport",
    "end",
  ]);

  testHelper.CleanConfigDutC([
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
    `interface ${Port.C}`,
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
