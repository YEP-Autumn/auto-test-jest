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
    LinkConstraint.four_devices_topo_links_type_6,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *                           +--------+                   +--------+
 *   StreamPort.A <=> PortB--|  DUTA  |--PortA <=> PortA--|  DUTB  |
 *                           +---+----+                   +---+----+
 *                               |                            |
 *                             PortD                        PortB
 *                               |                            |
 *                             PortD                        PortB
 *                               |                            |
 *                           +---+----+                   +---+----+
 *                           |  DUTD  |--PortC <=> PortC--|  DUTC  |
 *                           +--------+                   +---+----+
 *                                                            |
 *                                                           PortA
 *                                                            |
 *                                                       StreamPort.B
 *
 * 四台 DUT 均创建 vpn1，A~D 的 OSPF 接口、Loopback 与测试仪接入口全部
 * 绑定 vpn1，OSPF 改用 `router ospf 100 vrf vpn1`。主路径 A-B-C 唯一经 B，
 * LFA 备份经 D（A-D-C），所有 OSPF 接口启用 BFD（3ms × 3）。
 * 故障注入在 B 的 PortA 上执行 shutdown，A 侧接口保持 Up，只能依靠 BFD
 * 快速感知邻居中断后切换到预装的 LFA 备份路径，以此验证 VRF 场景下
 * BFD + OSPF LFA 的快速倒换能力。
 */
test("VRF 场景下 OSPF LFA 与 BFD 联动保护切换时 1 包/ms 流量丢包少于 50 个", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 198.51.100.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.41.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip vrf forwarding vpn1",
    "ip address 1.1.1.1/32",
    "no shutdown",
    "exit",
    "router ospf 100 vrf vpn1",
    "router-id 1.1.1.1",
    "network 10.0.12.0/24 area 0",
    "network 10.0.41.0/24 area 0",
    "network 1.1.1.1/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip vrf vpn1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.12.2/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.23.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip vrf forwarding vpn1",
    "ip address 2.2.2.2/32",
    "no shutdown",
    "exit",
    "router ospf 100 vrf vpn1",
    "router-id 2.2.2.2",
    "network 10.0.12.0/24 area 0",
    "network 10.0.23.0/24 area 0",
    "network 2.2.2.2/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutC([
    "configure terminal",
    "ip vrf vpn1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 203.0.113.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.23.2/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.34.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip vrf forwarding vpn1",
    "ip address 3.3.3.3/32",
    "no shutdown",
    "exit",
    "arp vrf vpn1 203.0.113.2 0002.0002.0002",
    "router ospf 100 vrf vpn1",
    "router-id 3.3.3.3",
    "network 10.0.23.0/24 area 0",
    "network 10.0.34.0/24 area 0",
    "network 203.0.113.0/24 area 0",
    "network 3.3.3.3/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutD([
    "configure terminal",
    "ip vrf vpn1",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.34.2/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip vrf forwarding vpn1",
    "ip address 10.0.41.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip vrf forwarding vpn1",
    "ip address 4.4.4.4/32",
    "no shutdown",
    "exit",
    "router ospf 100 vrf vpn1",
    "router-id 4.4.4.4",
    "network 10.0.34.0/24 area 0",
    "network 10.0.41.0/24 area 0",
    "network 4.4.4.4/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  // 所有 DUT 的 OSPF 进程必须绑定 vpn1，邻居和 BFD 会话均在 VRF 内建立。
  testHelper.ReadyCheckDutA("show ip ospf 100", "Process bound to VRF vpn1");
  testHelper.ReadyCheckDutB("show ip ospf 100", "Process bound to VRF vpn1");
  testHelper.ReadyCheckDutC("show ip ospf 100", "Process bound to VRF vpn1");
  testHelper.ReadyCheckDutD("show ip ospf 100", "Process bound to VRF vpn1");

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 90_000);
  testHelper.ReadyCheckDutD("show ip ospf neighbor", "Full", 90_000);

  // 每台 DUT 各有两条 OSPF BFD 会话，且会话所属 VRF 为 vpn1。
  const bfdSessionsUp = new RegExp(
    "Session State : Up[\\s\\S]*Session State : Up",
  );
  testHelper.ReadyCheckDutA("show bfd session detail", bfdSessionsUp, 90_000);
  testHelper.ReadyCheckDutB("show bfd session detail", bfdSessionsUp, 90_000);
  testHelper.ReadyCheckDutC("show bfd session detail", bfdSessionsUp, 90_000);
  testHelper.ReadyCheckDutD("show bfd session detail", bfdSessionsUp, 90_000);
  const bfdSessionsInVrf = new RegExp("vrf : vpn1[\\s\\S]*vrf : vpn1");
  testHelper.ExecRetMatchDutA("show bfd session detail", bfdSessionsInVrf);
  testHelper.ExecRetMatchDutB("show bfd session detail", bfdSessionsInVrf);
  testHelper.ExecRetMatchDutC("show bfd session detail", bfdSessionsInVrf);
  testHelper.ExecRetMatchDutD("show bfd session detail", bfdSessionsInVrf);

  // 主路径唯一经 B，LFA 备份经 D；确认目标前缀已进入 VRF 的 LFA 明细表。
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn1 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf 100 fast-reroute per-prefix",
    new RegExp("203\\.0\\.113\\.0/24[\\s\\S]*?10\\.0\\.41\\.1"),
    120_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf 100 fast-reroute per-prefix", [
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
    new RegExp("Protected by LFA\\s*:\\s*[1-9]\\d*"),
    new RegExp("203\\.0\\.113\\.0/24[\\s\\S]*?10\\.0\\.41\\.1"),
  ]);
  testHelper.ExecRetMatchDutA("show ip route vrf vpn1 203.0.113.2", [
    new RegExp("\\*\\s+10\\.0\\.12\\.2,\\s+via"),
    new RegExp("repair path: 10\\.0\\.41\\.1 via"),
  ]);
  testHelper.ReadyCheckDutA("ping vrf vpn1 3.3.3.3", " 0% packet loss", 60_000);

  testHelper.startCapture(StreamPort.B);

  // 每 1ms 发 1 帧：burst 间 gap 1ms，burst 内 5000 FPS。
  // 5000 个 burst 共 5000 包，发送约 6s；发送不等待完成。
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
        rate: 5000,
        rate_unit: BurstRateUnit.FRAME_PER_SEC,
      },
    },
    wait_time: 1000,
    wait_for_completion: false,
  });

  // PacketSender 启动后固定等待 3s 再返回，因此故障注入点在发流后约 4s。
  testHelper.sleep(1000);

  // 在 B 侧关闭 A-B 主链路：A 的 PortA 保持 Up，只能通过 BFD（3ms × 3）
  // 在约 9ms 内检测到邻居中断，随后切换到 VRF 内预装的 LFA 备份路径。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);

  // 控制面切到 A-D-C 后，VRF 内目的前缀仍可达。
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn1 203.0.113.2",
    new RegExp("10\\.0\\.41\\.1,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping vrf vpn1 3.3.3.3", " 0% packet loss", 60_000);

  // 等待剩余报文发送完成（5000 个，约 1 包/ms，含仪表开销约 6~8s）。
  testHelper.sleep(12000);
  testHelper.stopStream(StreamPort.A);

  // 5000 - 50 = 4950；匹配数大于 4950 即丢包少于 50 个。
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setIPv4({
      src: "198.51.100.2",
      dst: "203.0.113.2",
    }),
    expected_count: GreaterThan(5000 - 50),
  });

  // 恢复 B 的 PortA，确认 VRF 内路由回切主路径且 LFA 备份重新可用。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn1 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf 100 fast-reroute per-prefix",
    new RegExp("203\\.0\\.113\\.0/24[\\s\\S]*?10\\.0\\.41\\.1"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route vrf vpn1 203.0.113.2",
    new RegExp("repair path: 10\\.0\\.41\\.1 via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping vrf vpn1 3.3.3.3", " 0% packet loss", 60_000);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf 100",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "interface loopback0",
    "no ip address",
    "no ip vrf forwarding",
    "no shutdown",
    "exit",
    "no interface loopback0",
    "no ip vrf vpn1",
    "end",
  ]);

  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router ospf 100",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "interface loopback0",
    "no ip address",
    "no ip vrf forwarding",
    "no shutdown",
    "exit",
    "no interface loopback0",
    "no ip vrf vpn1",
    "end",
  ]);

  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router ospf 100",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "interface loopback0",
    "no ip address",
    "no ip vrf forwarding",
    "no shutdown",
    "exit",
    "no arp vrf vpn1 203.0.113.2",
    "no interface loopback0",
    "no ip vrf vpn1",
    "end",
  ]);

  testHelper.CleanConfigDutD([
    "configure terminal",
    "no router ospf 100",
    `interface ${Port.C}`,
    "no shutdown",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no shutdown",
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "interface loopback0",
    "no ip address",
    "no ip vrf forwarding",
    "no shutdown",
    "exit",
    "no interface loopback0",
    "no ip vrf vpn1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
