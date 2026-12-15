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
test("IPv6 PBR 将命中 ACL 的流量按策略下一跳转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 access-list acl_p6_traffic",
    "10 permit any 3000::1/128 any",
    "exit",
    "route-map rmap_p6_traffic permit 10",
    "match ipv6 address acl_p6_traffic",
    "set ipv6 next-hop 3040::2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 3020::1/64",
    "ip policy route-map rmap_p6_traffic",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ipv6 address 3040::1/64",
    "exit",
    "ipv6 neighbor 3040::2 0002.0002.0002",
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
  testHelper.sleep(2000);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: DeviceARouteMac,
        src: "00:00:00:11:22:33",
        type: 0x86dd,
      })
      .setIPv6({ src: "3000::1", dst: "4000::1", nh: 17 })
      .setUDP({ sport: 1000, dport: 2000 }),
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({
        dst: "0002.0002.0002",
        src: DeviceARouteMac,
        type: 0x86dd,
      })
      .setIPv6({ src: "3000::1", dst: "4000::1", nh: 17 })
      .setUDP({ sport: 1000, dport: 2000 }),
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ipv6 address 3020::1/64",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ipv6 address 3040::1/64",
    "switchport",
    "exit",
    "no ipv6 neighbor 3040::2",
    "no route-map rmap_p6_traffic",
    "no ipv6 access-list acl_p6_traffic",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
