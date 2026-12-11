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
test("MLD Snooping 静态组将 IPv6 组播流量转发到成员端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 mld snooping",
    "ipv6 mld snooping vlan 1",
    `ipv6 mld snooping vlan 1 static-group ff0e::1234 interface ${Port.B}`,
    "end",
  ]);

  const multicast = new PacketBuilder()
    .setEthernet({
      dst: "33:33:00:00:12:34",
      src: "0011.2233.4455",
      type: 0x86dd,
    })
    .setIPv6({ src: "2001:db8::1", dst: "ff0e::1234", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: multicast,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: multicast,
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no ipv6 mld snooping vlan 1 static-group ff0e::1234 interface ${Port.B}`,
    "no ipv6 mld snooping vlan 1",
    "no ipv6 mld snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
