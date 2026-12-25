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
    LinkConstraint.two_devices_topo_links_type_3,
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
 *  StreamPort.A <=> PortD--|        |                    +--------+
 *                          |  DUTA  | --PortA <=> PortA--|  DUTB  |--PortD <=> StreamPort.B
 *  StreamPort.C <=> PortB--|        |                    +--------+
 *                          +--------+
 */
test("支持在开启了flex模式的dot1q-tunnel接口上配置vlan类型的 mpls-vpws ac", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-l2-circuit t1 vlan 2",
    "exit",
    "interface loopback0",
    "ip address 192.168.10.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.10.10",
    "targeted-peer 192.168.11.10",
    "exit",
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 8.8.8.2/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "mpls-l2-circuit t1 ethernet",
    "exit",
    "interface loopback0",
    "ip address 192.168.11.10/32",
    "exit",
    "router rip",
    "network 0.0.0.0/0",
    "exit",
    "router ldp",
    "router-id 192.168.11.10",
    "targeted-peer 192.168.10.10",
    "exit",
    "mpls l2-circuit t1 200 192.168.10.10 raw",
    "end",
  ]);

  /** 配置 flex dotq-tunnel */
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 100-150",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "ethernet evc 2",
    "dot1q mapped-vlan 401",
    "exit",
    "ethernet evc 3",
    "dot1q mapped-vlan 402",
    "exit",
    "ethernet evc 4",
    "dot1q mapped-vlan 403",
    "exit",
    "ethernet evc 5",
    "dot1q mapped-vlan 404",
    "exit",
    "ethernet evc 6",
    "dot1q mapped-vlan 500",
    "exit",
    "vlan mapping table vm",
    "raw-vlan group 1 evc 5",
    "raw-vlan-translate 200 evc 1",
    "raw-vlan-translate 201 202 evc 2",
    "raw-vlan 203 evc 3",
    "raw-vlan untagged evc 4",
    "raw-vlan out-of-range evc 6",
    "raw-vlan 100 200 egress-vlan untagged",
    "raw-vlan 200 300 egress-vlan 123",
    "exit",
    `interface ${Port.D}`,
    "switchport dot1q-tunnel vlan mapping table vm",
    "switchport dot1q-tunnel allowed vlan add 400-404,500",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 400-404,500",
    "end",
  ]);

  testHelper.ReadyCheckDutB(
    "show mpls vc-table",
    new RegExp("Active"),
    180_000,
  );

  testHelper.ExecRetMatchDutB("show mpls l2-circuit", new RegExp("t1.*?200 "));
  testHelper.ExecRetMatchDutB(
    "show mpls vc-table",
    new RegExp("200.*?192.168.10.10.*?Active"),
  );

  /**
   * StreamPort.A 发送 vlan 2的报文时, StreamPort.B 能够收到报文
   * StreamPort.A 发送 vlan 200的报文时, StreamPort.C 能够收到vlan 400的报文
   * StreamPort.A 发送 vlan 201 202的报文时, StreamPort.C 能够收到vlan 201 401的报文
   * StreamPort.A 发送 vlan 203的报文时, StreamPort.C 能够收到vlan 203 402的报文
   * StreamPort.A 发送 vlan 不带vlan的报文时, StreamPort.C 能够收到vlan 403的报文
   * StreamPort.A 发送 vlan 100-150的报文时, StreamPort.C 能够收到携带内层100-150, 外层404的报文
   * StreamPort.A 发送 vlan 其他vlan的报文时, StreamPort.C 能够收到vlan 500的报文 (需要portB和portD都配置允许该vlan通行)
   *
   * (携带vlan 100 200的报文从PortB接口出时, 会剥离两层tag)
   * (携带vlan 200 300的报文从PortB接口出时, 会替换为vlan 123)
   *
   */

  /** VPWS AC：发送 VLAN 2，对端 Ethernet AC 收到不带 VLAN 的报文 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.B, [2], []);
  /** vlan-translate：单层 VLAN 200 -> 400 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [200], [400]);
  /** vlan-translate：外层 202、内层 201 -> 外层 401、内层 201 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [202, 201], [401, 201]);
  /** raw-vlan 203 -> 外层 402、内层 203 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [203], [402, 203]);
  /** untagged -> VLAN 403 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [], [403]);
  /** flex-vlan group 100-150 -> 内层 VLAN + 外层 404 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [100], [404, 100]);
  /** 其他 VLAN -> 外层 500 + 原 VLAN 300 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [300], [500, 300]);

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
    "no mpls-l2-circuit t1",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "exit",
    "no vlan mapping table vm",
    "no ethernet evc 1",
    "no ethernet evc 2",
    "no ethernet evc 3",
    "no ethernet evc 4",
    "no ethernet evc 5",
    "no ethernet evc 6",
    "no raw vlan group 1",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit t1",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "disable-ldp",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no mpls-l2-circuit t1",
    "switchport mode access",
    "exit",
    "no interface loopback 0",
    "no router rip",
    "no router ldp",
    "no mpls l2-circuit t1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
