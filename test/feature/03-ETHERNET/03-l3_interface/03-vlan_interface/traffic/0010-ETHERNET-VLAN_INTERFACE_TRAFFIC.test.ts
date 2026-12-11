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
test("VLAN 三层接口支持跨 VLAN 路由转发并统计报文", async () => {
  testHelper.ExecConfigDutA([
    "clear counters",
    "configure terminal",
    "vlan database",
    "vlan 300",
    "vlan 310",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 300",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 310",
    "exit",
    "interface vlan300",
    "ip address 1.1.1.1/24",
    "exit",
    "interface vlan310",
    "ip address 2.2.2.1/24",
    "exit",
    "arp 2.2.2.2 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface vlan300",
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    "show interface vlan310",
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
      .setIPv4({ src: "1.2.3.4", dst: "2.2.2.2" }),
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({ dst: "2.2.2", src: DeviceARouteMac, type: 0x0800 })
      .setIPv4({ src: "1.2.3.4", dst: "2.2.2.2" }),
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface vlan300",
    "no interface vlan310",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "no arp 2.2.2.2",
    "vlan database",
    "no vlan 300",
    "no vlan 310",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
