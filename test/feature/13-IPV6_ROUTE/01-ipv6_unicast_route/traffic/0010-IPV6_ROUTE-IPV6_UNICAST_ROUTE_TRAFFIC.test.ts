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
test("IPv6 静态路由将流量按下一跳送出目的接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 3020::1/64",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ipv6 address 3040::1/64",
    "exit",
    "ipv6 neighbor 3040::2 0002.0002.0002",
    "ipv6 route 4000::/64 3040::2",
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
  testHelper.ReadyCheckDutA(
    "show ipv6 route 4000::/64",
    "4000::/64",
    1000 * 20,
  );
  testHelper.ReadyCheckDutA("show ipv6 neighbor", "3040::2", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x86dd,
    })
    .setIPv6({ src: "3000::1", dst: "4000::1", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  const expected = new PacketBuilder()
    .setEthernet({
      dst: "0002.0002.0002",
      src: DeviceARouteMac,
      type: 0x86dd,
    })
    .setIPv6({ src: "3000::1", dst: "4000::1", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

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
    "no ipv6 route 4000::/64 3040::2",
    "no ipv6 neighbor 3040::2",
    `interface ${Port.B}`,
    "no ipv6 address 3040::1/64",
    "switchport",
    "exit",
    `interface ${Port.A}`,
    "no ipv6 address 3020::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
