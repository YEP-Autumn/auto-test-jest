import {
  DeviceARouteMac,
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
test("time-range + ACL + QoS 组合命中后重标记并转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "time-range tr_traffic",
    "periodic 00:00 daily to 23:59",
    "exit",
    "ip access-list acl_traffic",
    "10 permit udp any any time-range tr_traffic",
    "exit",
    "class-map type qos cm_traffic",
    "match access-group acl_traffic",
    "exit",
    "policy-map type qos pm_traffic",
    "class type qos cm_traffic",
    "set dscp cs3",
    "exit",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "service-policy type qos input pm_traffic",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    "arp 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10", proto: 17, tos: 40 })
    .setUDP({ sport: 1000, dport: 2000 });

  const marked = new PacketBuilder()
    .setEthernet({
      dst: "2.2.2",
      src: DeviceARouteMac,
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10", proto: 17, tos: 96 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: marked,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no service-policy type qos input",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "no arp 10.0.2.10",
    "no policy-map pm_traffic",
    "no class-map cm_traffic",
    "no ip access-list acl_traffic",
    "no time-range tr_traffic",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
