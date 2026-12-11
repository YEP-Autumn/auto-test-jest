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
test("IGMP Snooping 静态组将组播流量转发到成员端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip igmp snooping",
    "ip igmp snooping vlan 1",
    `ip igmp snooping vlan 1 static-group 239.1.1.1 interface ${Port.B}`,
    "end",
  ]);

  const multicast = new PacketBuilder()
    .setEthernet({
      dst: "01:00:5e:01:01:01",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.0.1", dst: "239.1.1.1", proto: 17 })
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
    `no ip igmp snooping vlan 1 static-group 239.1.1.1 interface ${Port.B}`,
    "no ip igmp snooping vlan 1",
    "no ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
