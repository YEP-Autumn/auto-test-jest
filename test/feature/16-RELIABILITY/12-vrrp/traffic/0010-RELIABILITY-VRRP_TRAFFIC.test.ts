import {
  GreaterThan,
  TransmitMode,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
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

test("VRRP Master 对虚拟 IP 的 ARP 请求返回应答", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "interface vlan10",
    "ip address 10.0.10.1/24",
    "exit",
    "router vrrp 1",
    "interface vlan10",
    "priority 200",
    "virtual-ip 10.0.10.254",
    "advertisement-interval 1",
    "enable",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "interface vlan10",
    "ip address 10.0.10.2/24",
    "exit",
    "router vrrp 1",
    "interface vlan10",
    "priority 100",
    "virtual-ip 10.0.10.254",
    "advertisement-interval 1",
    "enable",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show vrrp",
    "State               : Master",
    1000 * 30,
  );

  const request = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.0.10.10",
      hwdst: "0000.0000.0000",
      pdst: "10.0.10.254",
    });

  const reply = new PacketBuilder().setARP({
    op: 2,
    psrc: "10.0.10.254",
    pdst: "10.0.10.10",
  });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: request,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 3 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: reply,
    expected_count: GreaterThan(0),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no interface vlan10",
    `interface ${Port.D}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    "no interface vlan10",
    `interface ${Port.D}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
