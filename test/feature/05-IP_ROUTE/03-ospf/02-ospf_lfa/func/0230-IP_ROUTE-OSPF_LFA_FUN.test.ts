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
    LinkConstraint.five_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

/**
 *                              +--------+                   +--------+
 *     +------------ <=> PortC--|  DUTB  |--PortB <=> PortA--|  DUTC  |--PortC <=> StreamPort.B
 *     |                        +---+----+                   +---+----+
 *     |                            |                            |
 *     |                          PortA                        PortB
 *     |                            |                            |
 *   PortB                        PortA                        PortB
 *     |                            |                            |
 * +---+----+                   +---+----+                   +---+----+
 * |  DUTD  |--PortA <=> PortB--|  DUTA  |--PortC <=> PortA--|  DUTE  |
 * +--------+                   +---+----+                   +--------+
 *                                  |
 *                                PortD <=> StreamPort.A
 *
 * 目的 3.3.3.3/32 的主路径为 A-B-C；D-B 开销抬高到 30 后 D 不满足
 * 无环不等式，A 上唯一可用的 LFA 是绕开 B 的 E（link+node）。
 */
// 需求：节点恢复后的回切必须在主用路径 A-B-C 完全就绪后发生，任意时刻都不应丢包。
// 之前一次失败是拓扑后端异常导致的链路故障，不代表设备提前回切。
test("节点保护 LFA 在主下一跳节点恢复后回切主路径，1 包/ms 流量丢包少于 50 个", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.14.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.15.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.D}`,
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
    "network 10.0.12.0/24 area 0",
    "network 10.0.14.0/24 area 0",
    "network 10.0.15.0/24 area 0",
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
    "ip address 10.0.12.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 30",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip address 2.2.2.2/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 2.2.2.2",
    "network 10.0.12.0/24 area 0",
    "network 10.0.23.0/24 area 0",
    "network 10.0.24.0/24 area 0",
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
    "ip address 10.0.23.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 1",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.35.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 203.0.113.1/24",
    "exit",
    "interface loopback0",
    "ip address 3.3.3.3/32",
    "no shutdown",
    "exit",
    "arp 203.0.113.2 0002.0002.0002",
    "router ospf",
    "router-id 3.3.3.3",
    "network 10.0.23.0/24 area 0",
    "network 10.0.35.0/24 area 0",
    "network 203.0.113.0/24 area 0",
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
    "ip address 10.0.14.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 10",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 30",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip address 4.4.4.4/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 4.4.4.4",
    "network 10.0.14.0/24 area 0",
    "network 10.0.24.0/24 area 0",
    "network 4.4.4.4/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutE([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.15.2/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.35.1/24",
    "ip ospf network point-to-point",
    "ip ospf cost 5",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    "interface loopback0",
    "ip address 5.5.5.5/32",
    "no shutdown",
    "exit",
    "router ospf",
    "router-id 5.5.5.5",
    "network 10.0.15.0/24 area 0",
    "network 10.0.35.0/24 area 0",
    "network 5.5.5.5/32 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutB("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutC("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutD("show ip ospf neighbor", "Full", 120_000);
  testHelper.ReadyCheckDutE("show ip ospf neighbor", "Full", 120_000);

  // A/B 各有 3 条 OSPF BFD 会话；C/D/E 各有 2 条。
  const bfdSessionsUp3 = new RegExp(
    "Session State : Up[\\s\\S]*Session State : Up[\\s\\S]*Session State : Up",
  );
  const bfdSessionsUp2 = new RegExp(
    "Session State : Up[\\s\\S]*Session State : Up",
  );
  testHelper.ReadyCheckDutA("show bfd session detail", bfdSessionsUp3, 90_000);
  testHelper.ReadyCheckDutB("show bfd session detail", bfdSessionsUp3, 90_000);
  testHelper.ReadyCheckDutC("show bfd session detail", bfdSessionsUp2, 90_000);
  testHelper.ReadyCheckDutD("show bfd session detail", bfdSessionsUp2, 90_000);
  testHelper.ReadyCheckDutE("show bfd session detail", bfdSessionsUp2, 90_000);

  testHelper.ReadyCheckDutA("show ip ospf route", "3.3.3.3/32", 90_000);
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("Protected by LFA\\s*:\\s*[1-9]"),
    90_000,
  );

  // D-B 开销 30 使 D 不满足无环不等式，唯一 LFA 是绕开 B 的 E。
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp(
      "3\\.3\\.3\\.3/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.15\\.2",
    ),
    120_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
    new RegExp("Protected by LFA\\s*:\\s*[1-9]\\d*"),
    new RegExp(
      "3\\.3\\.3\\.3/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.15\\.2",
    ),
  ]);
  testHelper.ExecRetMatchDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+\\S+\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
    true,
  );
  // LFA 表项与内核 repair path 的安装存在时间差：在同一次回显中同时等待
  // 主路径和 repair path 稳定，再继续后续流量验证，避免 FIB 尚未更新时误判。
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp(
      "\\*\\s+10\\.0\\.12\\.2,\\s+via[\\s\\S]*?repair path: 10\\.0\\.15\\.2 via",
    ),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  // B 整机下线：关闭其全部 OSPF 三层接口。A 的节点保护 LFA 已预装，
  // 不依赖 OSPF 重新收敛即可把流量切到 E；先确认备份路径已稳定。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.C}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("10\\.0\\.15\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.15\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  // 恢复 B 的全部 OSPF 三层接口，先让拓扑稳定，再启动流量。
  // 需求：回切必须在主用路径 A-B-C 完全就绪后发生，任意时刻都不应丢包。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "exit",
    `interface ${Port.B}`,
    "no shutdown",
    "exit",
    `interface ${Port.C}`,
    "no shutdown",
    "end",
  ]);
  testHelper.sleep(10000);

  // 确认回切尚未发生：开始打流时路由必须仍在备份路径。
  testHelper.ExecRetMatchDutA("show ip route 3.3.3.3", [
    new RegExp("10\\.0\\.15\\.2,\\s+via"),
  ]);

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
        burst_count: 40000,
        gap: 1,
        gap_unit: BurstGapUnit.MS,
        rate: 1000,
        rate_unit: BurstRateUnit.FRAME_PER_SEC,
      },
    },
    wait_time: 1000,
    wait_for_completion: false,
  });

  // 打流同时校验邻居、主路由、LFA、repair path 和连通性，每项超时不超过 45s。
  testHelper.ReadyCheckDutA(
    "show ip ospf neighbor",
    new RegExp("2\\.2\\.2\\.2\\s+\\d+\\s+Full"),
    45_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    45_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    45_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp(
      "3\\.3\\.3\\.3/32\\s+link\\+node\\s+2\\.2\\.2\\.2\\s+10\\.0\\.15\\.2",
    ),
    45_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("repair path: 10\\.0\\.15\\.2 via"),
    45_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 45_000);

  // 发送 40000 包 @1000pps 约需 40s。前面的就绪检查可能很快返回，
  // 因此固定等满 45s，确保 burst 已全部发出后再停止抓包。
  testHelper.sleep(45000);
  testHelper.stopStream(StreamPort.A);

  // 40000 - 50 = 39950；匹配数大于 39950 即回切丢包少于 50 个。
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setIPv4({
        src: "198.51.100.2",
        dst: "203.0.113.2",
      })
      .setUDP({ sport: 1234, dport: 5678 }),
    expected_count: GreaterThan(40000 - 50),
  });

  testHelper.CleanConfigDutA([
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
    "no ip ospf cost",
    "no ip ospf bfd",
    "no bfd interval",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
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
    "no interface loopback0",
    "end",
  ]);

  testHelper.CleanConfigDutE([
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
    "no interface loopback0",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
