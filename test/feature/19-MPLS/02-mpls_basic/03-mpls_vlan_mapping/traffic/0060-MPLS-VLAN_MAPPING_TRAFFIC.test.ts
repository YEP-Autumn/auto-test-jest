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
test("支持在开启了flex模式的dot1q-tunnel接口上配置vlan + cvlan类型的 mpls-vpls ac", async () => {
  /** 配置 MPLS VPLS */
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "label-switching",
    "ip address 11.11.9.1/24",
    "enable-ldp",
    "exit",
    `interface ${Port.D}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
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
    "switchport dot1q-tunnel allowed vlan add 123,200,300,400-404,500",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 123,200,300,400-404,500",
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
   * StreamPort.A 发送 vlan 3 2 的报文时, StreamPort.B 能够收到报文
   * StreamPort.A 发送 vlan 200的报文时, StreamPort.C 能够收到vlan 400的报文
   * StreamPort.A 发送 vlan 201 202的报文时, StreamPort.C 能够收到vlan 201 401的报文
   * StreamPort.A 发送 vlan 203的报文时, StreamPort.C 能够收到vlan 203 402的报文
   * StreamPort.A 发送 vlan 不带vlan的报文时, StreamPort.C 能够收到vlan 403的报文
   * StreamPort.A 发送 vlan 100-150的报文时, StreamPort.C 能够收到携带内层100-150, 外层404的报文
   * StreamPort.A 发送 vlan 其他vlan的报文时, StreamPort.C 能够收到 报文原vlan + 外层 vlan 500的报文 (需要portB和portD都配置允许该vlan通行)
   *
   * (携带vlan 100 200的报文从PortD接口出时, 会剥离两层tag)
   * (携带vlan 200 300的报文从PortD接口出时, 会替换为vlan 123)
   *
   */

  /** VPLS VLAN + CVLAN AC：外层 2、内层 3 -> 对端保留 VLAN 2/3 双层标签 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.B, [2, 3], [2, 3]);
  /** vlan-translate：VLAN 200 -> 400 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [200], [400]);
  /** vlan-translate：外层 202、内层 201 -> 外层 401、内层 201 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [202, 201], [401, 201]);
  /** raw-vlan 203 -> 外层 402、内层 203 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [203], [402, 203]);
  /** untagged -> VLAN 403 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [], [403]);
  /** flex-vlan group 100-150 -> 内层 VLAN + 外层 404 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [100], [404, 100]);
  /** 其他 VLAN -> 外层 500 */
  addVlanFlow(testHelper, StreamPort.A, StreamPort.C, [44], [500, 44]);
  /** 双层 VLAN：外层 200、内层 100 从 PortD 出时剥离两层 tag（StreamPort.C -> StreamPort.A） */
  addVlanFlow(testHelper, StreamPort.C, StreamPort.A, [200, 100], []);
  /** 双层 VLAN：外层 300、内层 200 从 PortD 出时替换为 VLAN 123（StreamPort.C -> StreamPort.A） */
  addVlanFlow(testHelper, StreamPort.C, StreamPort.A, [300, 200], [123]);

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
    "no ethernet evc 3",
    "no ethernet evc 4",
    "no ethernet evc 5",
    "no ethernet evc 6",
    "no raw vlan group 1",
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
