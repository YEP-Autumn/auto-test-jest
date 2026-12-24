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
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("配置 EVPN/VXLAN 后 BGP 路由应引导测试仪流量完成转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "vlan 10 overlay enable",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "vxlan uplink enable",
    "ip address 192.168.1.1/24",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 10",
    "exit",
    "interface loopback0",
    "ip address 10.1.1.1/32",
    "exit",
    "interface nve0",
    "source loopback0",
    "member vni 10",
    "exit",
    "overlay",
    "vlan 10 vni 10",
    "exit",
    "evpn",
    "vni 10",
    "rd 10:1",
    "route-target both 10:10",
    "exit",
    "exit",
    "router bgp 100 view test1",
    "bgp router-id 10.1.1.1",
    "neighbor 10.2.2.2 remote-as 100",
    "neighbor 10.2.2.2 update-source loopback0",
    "address-family ipv4",
    "neighbor 10.2.2.2 activate",
    "exit-address-family",
    "address-family l2vpn evpn",
    "neighbor 10.2.2.2 activate",
    "neighbor 10.2.2.2 send-community both",
    "exit-address-family",
    "exit",
    "ip route 10.2.2.2/32 192.168.1.2",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "vlan database",
    "vlan 10",
    "vlan 10 overlay enable",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "vxlan uplink enable",
    "ip address 192.168.1.2/24",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 10",
    "exit",
    "interface loopback0",
    "ip address 10.2.2.2/32",
    "exit",
    "interface nve0",
    "source loopback0",
    "member vni 10",
    "exit",
    "overlay",
    "vlan 10 vni 10",
    "exit",
    "evpn",
    "vni 10",
    "rd 10:2",
    "route-target both 10:10",
    "exit",
    "exit",
    "router bgp 100 view test1",
    "bgp router-id 10.2.2.2",
    "neighbor 10.1.1.1 remote-as 100",
    "neighbor 10.1.1.1 update-source loopback0",
    "address-family ipv4",
    "neighbor 10.1.1.1 activate",
    "exit-address-family",
    "address-family l2vpn evpn",
    "neighbor 10.1.1.1 activate",
    "neighbor 10.1.1.1 send-community both",
    "exit-address-family",
    "exit",
    "ip route 10.1.1.1/32 192.168.1.1",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.2.2.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show overlay",
    new RegExp("10.*?10\\.2\\.2\\.2"),
    60000,
  );

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    packet: new PacketBuilder()
      .setEthernet({
        dst: "00:00:00:44:55:77",
        src: "00:00:00:44:55:66",
        type: 0x8100,
      })
      .setVLAN({ vlan: 10, type: 0x0800 })
      .setIPv4({ src: "100.100.100.1", dst: "10.10.10.100" }),
    port: StreamPort.A,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({ dst: "00:00:00:44:55:77", src: "00:00:00:44:55:66" })
      .setIPv4({ src: "100.100.100.1", dst: "10.10.10.100" }),
    expected_count: 10,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no evpn",
    "no router bgp 100 view test1",
    "no interface nve0",
    "no interface loopback0",
    "overlay",
    "no vlan 10 vni",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "vxlan uplink disable",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "exit",
    "no ip route 10.2.2.2/32",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no evpn",
    "no router bgp 100 view test1",
    "no interface nve0",
    "no interface loopback0",
    "overlay",
    "no vlan 10 vni",
    "exit",
    "vlan database",
    "no vlan 10",
    "exit",
    `interface ${Port.A}`,
    "switchport",
    "vxlan uplink disable",
    "exit",
    `interface ${Port.D}`,
    "switchport mode access",
    "exit",
    "no ip route 10.1.1.1/32",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
