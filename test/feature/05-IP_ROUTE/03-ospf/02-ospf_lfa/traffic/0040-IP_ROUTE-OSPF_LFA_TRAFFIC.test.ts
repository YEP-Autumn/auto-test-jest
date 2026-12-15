import {
  BurstGapUnit,
  BurstRateUnit,
  DeviceARouteMac,
  GreaterThan,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

jest.setTimeout(1000 * 60 * 15);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.five_devices_topo_links_type_5,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *
 *         +---------------------------------------------------+
 *         |                       DUTE                        |
 *         |                    L2 switch                      |
 *         +-----+-------------------+-------------------+-----+
 *               |                   |                   |
 *             PortA               PortB               PortC
 *               |                   |                   |
 *             PortA               PortA               PortA
 *               |                   |                   |
 *           +---+----+          +---+----+          +---+----+
 *           |  DUTA  |          |  DUTB  |          |  DUTC  |
 *           +---+----+          +---+----+          +---+----+
 *               |                   |                   |
 *             PortB               PortB               PortB
 *               |                   |                   |
 *         StreamPort.A    +---------+-------------------+---------+
 *                         |                 DUTD                  |
 *                         +-------------------+-------------------+
 *                                             |
 *                                           PortC
 *                                             |
 *                                       StreamPort.B
 *
 * DUTE 为中心二层交换机，A/B/C 通过其 access 端口处于同一个广播域；
 * DUTB、DUTC 再分别通过三层点对点链路连接 DUTD。主路径 A-B-D，
 * DUTC 与 DUTB 在同一广播网段，备份 A-C-D 绕开 B 节点但仍使用
 * 该广播网段，理论上应为 node-protecting、非 link-protecting。
 */
test("Broadcast 共享网段下 node-only LFA 的 Type 验证与节点故障快速倒换", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.1.1/24",
    "ip ospf network broadcast",
    "ip ospf cost 1",
    "ip ospf priority 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 198.51.100.1/24",
    "exit",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 1.1.1.1",
    "network 10.0.1.0/24 area 0",
    "network 1.1.1.1/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.1.2/24",
    "ip ospf network broadcast",
    "ip ospf cost 1",
    "ip ospf priority 100",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.2.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip address 2.2.2.2/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 2.2.2.2",
    "network 10.0.1.0/24 area 0",
    "network 10.0.2.0/24 area 0",
    "network 2.2.2.2/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.1.3/24",
    "ip ospf network broadcast",
    "ip ospf cost 3",
    "ip ospf priority 50",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.3.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip address 3.3.3.3/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 3.3.3.3",
    "network 10.0.1.0/24 area 0",
    "network 10.0.3.0/24 area 0",
    "network 3.3.3.3/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutD([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.2.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.3.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 2",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 203.0.113.1/24",
    "exit",
    "interface loopback0",
    "ip address 4.4.4.4/32",
    "no shutdown",
    "exit",
    "arp 203.0.113.2 0002.0002.0002",
    "router ospf",
    "router-id 4.4.4.4",
    "network 10.0.2.0/24 area 0",
    "network 10.0.3.0/24 area 0",
    "network 4.4.4.4/32 area 0",
    "network 203.0.113.0/24 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  // DUTE 仅作为中心二层交换机，把 A/B/C 的三个端口放到同一广播域。
  testHelper.ExecConfigDutE([
    "configure terminal",
    "vlan database",
    "vlan 2",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "switchport mode access",
    "switchport access vlan 2",
    "no shutdown",
    "end",
  ]);

  // A 必须同时与 B、C 形成 Full；仅匹配任意一个 Full 会掩盖 DROther 之间的 2-Way。
  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("2\\.2\\.2\\.2\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("3\\.3\\.3\\.3\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutB(
    "show ip ospf neighbor",
    new RegExp("1\\.1\\.1\\.1\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutC(
    "show ip ospf neighbor",
    new RegExp("1\\.1\\.1\\.1\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutD(
    "show ip ospf neighbor",
    new RegExp("2\\.2\\.2\\.2\\s+\\d+\\s+Full"),
    120_000,
  );
  testHelper.ReadyCheckDutD(
    "show ip ospf neighbor",
    new RegExp("3\\.3\\.3\\.3\\s+\\d+\\s+Full"),
    120_000,
  );

  // 共享广播域上 A 有 B/C 两条 BFD；B/C 还各有一条到 D 的 BFD。
  const bfdUp2 = new RegExp("Session State : Up[\\s\\S]*Session State : Up");
  const bfdUp3 = new RegExp(
    "Session State : Up[\\s\\S]*Session State : Up[\\s\\S]*Session State : Up",
  );
  testHelper.ReadyCheckDutA("show bfd session detail", bfdUp2, 90_000);
  testHelper.ReadyCheckDutB("show bfd session detail", bfdUp3, 90_000);
  testHelper.ReadyCheckDutC("show bfd session detail", bfdUp3, 90_000);
  testHelper.ReadyCheckDutD("show bfd session detail", bfdUp2, 90_000);

  testHelper.ReadyCheckDutA("show ip ospf route", "4.4.4.4/32", 90_000);
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("Protected by LFA\\s*:\\s*[1-9]"),
    90_000,
  );

  // 先确认目标前缀的备份下一跳是共享网段上的 C。
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("4\\.4\\.4\\.4/32\\s+\\S+\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
    120_000,
  );

  // 先排除 link+node：如果设备把同网段备份仍标成 link+node，
  // 说明它没有 node-only 类型，用例立即失败并记录实际回显。
  testHelper.ExecRetMatchDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp(
      "4\\.4\\.4\\.4/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3",
    ),
    true,
  );

  // 广播网段上的备份邻居 C 绕开主下一跳 B，期望 Type 为 node。
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
    120_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
    new RegExp("Protected by LFA\\s*:\\s*[1-9]\\d*"),
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
  ]);
  testHelper.ExecRetMatchDutA("show ip route 4.4.4.4", [
    new RegExp("\\*\\s+10\\.0\\.1\\.2,\\s+via"),
    new RegExp("repair path: 10\\.0\\.1\\.3 via"),
  ]);
  testHelper.ReadyCheckDutA("ping 4.4.4.4", " 0% packet loss", 60_000);
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.1\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp(
      "203\\.0\\.113\\.0/24\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3",
    ),
    120_000,
  );

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: new PacketBuilder()
      .setEthernet({
        dst: DeviceARouteMac,
        src: "00:00:00:44:55:66",
        type: 0x0800,
      })
      .setIPv4({ src: "198.51.100.2", dst: "203.0.113.2", proto: 17 })
      .setUDP({ sport: 1234, dport: 5678 }),
    transmit_param: {
      mode: TransmitMode.BURST,
      param: {
        burst_size: 1,
        burst_count: 5000,
        gap: 1,
        gap_unit: BurstGapUnit.MS,
        rate: 1000,
        rate_unit: BurstRateUnit.FRAME_PER_SEC,
      },
    },
    wait_time: 1000,
    wait_for_completion: false,
  });

  testHelper.sleep(1000);

  // DUTB 节点整体下线：关闭其广播网段接口和到 DUTD 的接口。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "10.0.1.2", 120_000, true);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("10\\.0\\.1\\.3,\\s+via"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.1\\.3,\\s+via"),
    120_000,
  );
  testHelper.ReadyCheckDutA("ping 4.4.4.4", " 0% packet loss", 60_000);

  testHelper.sleep(12000);
  testHelper.stopStream(StreamPort.A);
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setIPv4({
      src: "198.51.100.2",
      dst: "203.0.113.2",
    }),
    expected_count: GreaterThan(5000 - 50),
  });

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "10.0.1.2", 120_000);
  testHelper.ReadyCheckDutA(
    "show ip route 4.4.4.4",
    new RegExp("10\\.0\\.1\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("4\\.4\\.4\\.4/32\\s+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.1\\.3"),
    120_000,
  );
  testHelper.ReadyCheckDutA("ping 4.4.4.4", " 0% packet loss", 60_000);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf priority",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf priority",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf priority",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutD([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "no arp 203.0.113.2",
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutE([
    "configure terminal",
    "vlan database",
    "no vlan 2",
    "exit",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "no switchport access vlan",
    "switchport mode access",
    "no shutdown",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
