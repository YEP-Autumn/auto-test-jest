import {
  GreaterThan,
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
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *                          +--------+                   +--------+
 *                          |        |--PortA <=> PortA--|        |
 *  StreamPort.A <=> PortD--|  DUTA  |                   |  DUTB  |--PortD <=> StreamPort.B
 *                          |        |--PortC <=> PortC--|        |
 *                          +--------+                   +--------+
 *
 */
test("测试MPLS L3VPN VRF ping 连通性并触发未知邻居 ARP", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn1",
    "rd 1:1",
    "route-target both 1:1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 1.1.1.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip vrf forwarding vpn1",
    "ip address 2.2.2.2/24",
    "exit",
    "interface loopback0",
    "ip address 5.5.5.5/32",
    "exit",
    "router ospf",
    "redistribute connected",
    "network 1.1.1.0/24 area 0",
    "exit",
    "router bgp 1",
    "neighbor 6.6.6.6 remote-as 1",
    "neighbor 6.6.6.6 update-source loopback0",
    "address-family vpnv4 unicast",
    "neighbor 6.6.6.6 activate",
    "neighbor 6.6.6.6 send-community both",
    "exit-address-family",
    "address-family ipv4 vrf vpn1",
    "redistribute connected",
    "exit-address-family",
    "exit",
    "router ldp",
    "router-id 5.5.5.5",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip vrf vpn1",
    "rd 1:1",
    "route-target both 1:1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 1.1.1.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip vrf forwarding vpn1",
    "ip address 3.3.3.3/24",
    "exit",
    "interface loopback0",
    "ip address 6.6.6.6/32",
    "exit",
    "router ospf",
    "redistribute connected",
    "network 1.1.1.0/24 area 0",
    "exit",
    "router bgp 1",
    "neighbor 5.5.5.5 remote-as 1",
    "neighbor 5.5.5.5 update-source loopback0",
    "address-family vpnv4 unicast",
    "neighbor 5.5.5.5 activate",
    "neighbor 5.5.5.5 send-community both",
    "exit-address-family",
    "address-family ipv4 vrf vpn1",
    "redistribute connected",
    "exit-address-family",
    "exit",
    "router ldp",
    "router-id 6.6.6.6",
    "end",
  ]);

  /** 等待ospf建立连接 */
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 80_000);

  /** 等待bgp建立连接 */
  testHelper.ReadyCheckDutA("show ip route 6.6.6.6/32", "6.6.6.6", 30_000);
  testHelper.CleanConfigDutA(["clear ip bgp *"]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors",
    "BGP state = Established",
    60_000,
  );

  /** 等待ldp建立连接 */
  testHelper.ExecConfigDutA(["clear ldp session *"]);
  testHelper.ReadyCheckDutA("show ldp session", "OPERATIONAL", 90_000);

  testHelper.startCapture(StreamPort.B);

  /**
   * 先用 DUTB 的 VRF 接口地址验证数据面连通性（0% 丢包），
   * 再 ping 未知邻居 3.3.3.100 触发 ARP；后者没有主机应答，
   * 不能用 0% 丢包判定，否则会把“ARP 触发成功”误判为失败。
   */
  testHelper.ExecRetMatchDutA(
    "ping vrf vpn1 -a 2.2.2.2 3.3.3.3",
    new RegExp("0(?:\\.0)?% packet loss"),
  );
  testHelper.ExecConfigDutA(["ping vrf vpn1 -a 2.2.2.2 3.3.3.100"]);

  testHelper.addPktChecker({
    expected_count: GreaterThan(0),
    packet: new PacketBuilder().setARP({ pdst: "3.3.3.100" }),
    port: StreamPort.B,
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "no ip vrf vpn1",
    "no interface loopback 0",
    "no router ospf",
    "no router bgp 1",
    "no router ldp",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "no ip vrf vpn1",
    "no interface loopback 0",
    "no router ospf",
    "no router bgp 1",
    "no router ldp",
    "end",
  ]);
  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
