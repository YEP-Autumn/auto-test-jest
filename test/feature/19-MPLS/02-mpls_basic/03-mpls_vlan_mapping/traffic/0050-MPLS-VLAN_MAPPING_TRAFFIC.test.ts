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

const VLAN_TRAFFIC_BASE_ETHERNET = {
  dst: "00:00:01:00:00:ee",
  src: "00:00:a0:0a:00:66",
};

/** 构造带零到两层 VLAN 的 IPv4 报文，VLAN 数组按外层到内层顺序传入。 */
function buildVlanFrame(vlans: number[]): PacketBuilder {
  const packet = new PacketBuilder().setEthernet({
    ...VLAN_TRAFFIC_BASE_ETHERNET,
    type: vlans.length > 0 ? 0x8100 : 0x0800,
  });

  vlans.forEach((vlan, index) => {
    const isInner = index === vlans.length - 1;
    packet.setVLAN({ vlan, type: isInner ? 0x0800 : 0x8100 });
  });

  return packet.setIPv4({ src: "1.1.1.1", dst: "2.2.2.2" });
}

/** 从 sender 发送报文，并在 capture 端口校验转换后的 VLAN 组合。 */
function addVlanFlow(
  helper: TestHelper,
  sender: StreamPort,
  capture: StreamPort,
  inputVlans: number[],
  outputVlans: number[],
  count: number = 10,
): void {
  helper.startCapture(capture);
  helper.addPktSender({
    port: sender,
    packet: buildVlanFrame(inputVlans),
    transmit_param: {
      mode: TransmitMode.STEP,
      param: { step_count: count },
    },
  });
  helper.addPktChecker({
    port: capture,
    packet: buildVlanFrame(outputVlans),
    expected_count: count,
  });
}

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.three_devices_topo_links_type_2,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/*
 *                          +--------+                   +--------+
 *  StreamPort.A <=> PortD--|        |                   |        |
 *                          |  DUTA  |--PortA <=> PortA--|  DUTB  |--PortB
 *  StreamPort.C <=> PortB--|        |                   |        |    |
 *                          +--------+                   +--------+    |
 *                                                                     |
 *                                                       +--------+    |
 *                               StreamPort.B <=> PortD--|  DUTC  |--PortB
 *                                                       +--------+
 */
test("支持在开启了vlan-translate功能的接口上配置vlan + cvlan 类型mpls-vpls ac", async () => {
  testHelper.ExecConfigDutA([
    /** 配置MPLS VPLS */
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 2 cvlan 3",
    "exit",
    "interface loopback0",
    "ip address 11.11.1.1/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.4.4 raw",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.1.1",
    "targeted-peer 11.11.4.4",
    "transport-address 11.11.1.1",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.13.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.2/24",
    "enable-ldp",
    "exit",
    "interface loopback0",
    "ip address 11.11.2.2/32",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.2.2",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.13.4/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 2",
    "exit",
    "interface loopback0",
    "ip address 11.11.4.4/32",
    "exit",
    "mpls vpls v1 100",
    "vpls-peer 11.11.1.1 raw",
    "exit",
    "router rip",
    "network 11.11.0.0/16",
    "exit",
    "router ldp",
    "router-id 11.11.4.4",
    "targeted-peer 11.11.1.1",
    "transport-address 11.11.4.4",
    "end",
  ]);

  /** 配置 vlan-translate */
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "ethernet evc 1",
    "dot1q mapped-vlan 333",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 444",
    "exit",
    "vlan mapping table vm",
    "raw-vlan 123 evc 1",
    "raw-vlan 100 200 evc 2",
    "exit",
    `interface ${Port.D}`,
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm",
    "switchport trunk allowed vlan add 333,444",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 333,444",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ldp vpls", new RegExp("Up"), 180_000);
  testHelper.ReadyCheckDutC("show ldp vpls", new RegExp("Up"), 180_000);
  testHelper.ReadyCheckDutA(
    "show ldp session",
    new RegExp("11.11.2.2.*?OPERATIONAL"),
    1000 * 45,
  );
  testHelper.ReadyCheckDutA(
    "show ldp session",
    new RegExp("11.11.4.4.*?OPERATIONAL"),
    1000 * 45,
  );
  testHelper.ReadyCheckDutC(
    "show ldp session",
    new RegExp("11.11.1.1.*?OPERATIONAL"),
    1000 * 45,
  );
  testHelper.ReadyCheckDutC(
    "show ldp session",
    new RegExp("11.11.2.2.*?OPERATIONAL"),
    1000 * 45,
  );

  /**
   * StreamPort.A 发送vlan tag 3 2 的报文, StreamPort.B 可以收到
   * StreamPort.A 发送vlan tag 123的报文, StreamPort.C 可以收到vlan tag为333的报文
   * StreamPort.A 发送vlan tag 100 200 的报文, StreamPort.C 可以收到vlan tag为100 444的报文
   *
   * (删除其中任意一个'mpls或vlan-translate'不会影响另一个的功能)
   */

  /** VLAN + CVLAN AC：外层 2、内层 3 -> 对端保留 VLAN 2/3 双层标签 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.B, [2, 3], [2, 3]);
  /** vlan-translate：VLAN 123 -> 333 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [123], [333]);
  /** vlan-translate：外层 200、内层 100 -> 外层 444、内层 100 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [200, 100], [444, 100]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 2-500",
    "exit",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-vpls v1 vlan 2",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "exit",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "no ethernet evc 2",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.B}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    `interface ${Port.B}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-vpls v1 vlan 2",
    "switchport mode access",
    "exit",
    "no interface loopback 0",
    "no mpls vpls v1",
    "no router rip",
    "no router ldp",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
