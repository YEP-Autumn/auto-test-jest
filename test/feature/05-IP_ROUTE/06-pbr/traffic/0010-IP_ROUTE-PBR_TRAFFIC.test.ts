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
test("PBR 将命中 ACL 的流量按策略下一跳转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list pbr_acl_traffic",
    "10 permit any any any",
    "exit",
    "route-map pbr_traffic permit 10",
    "match ip address pbr_acl_traffic",
    "set ip next-hop 2.2.2.2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "ip policy route-map pbr_traffic",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 2.2.2.1/24",
    "exit",
    "arp 2.2.2.2 2.2.2",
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
  testHelper.ReadyCheckDutA("show ip arp", "2.2.2.2", 30_000);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: DeviceARouteMac,
        src: "00:00:00:11:22:33",
        type: 0x0800,
      })
      .setIPv4({ src: "1.2.3.4", dst: "9.9.9.9" }),
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "2.2.2",
        src: DeviceARouteMac,
        type: 0x0800,
      })
      .setIPv4({ src: "1.2.3.4", dst: "9.9.9.9" }),
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "no arp 2.2.2.2",
    "no route-map pbr_traffic",
    "no ip access-list pbr_acl_traffic",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
