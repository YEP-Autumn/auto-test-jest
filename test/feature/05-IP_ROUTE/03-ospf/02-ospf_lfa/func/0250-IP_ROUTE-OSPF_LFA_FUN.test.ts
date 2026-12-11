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
 * 主路径 A-B-C，唯一 LFA 为 A-D-B-C（Type=link，仍经过 B）；
 * A-E-C 不满足 LFA 不等式，故障前不能作为备份。
 * 所有 OSPF 接口启用 BFD（3ms × 3），故障统一在 B 上执行 shutdown，
 * 避免依赖 SDN 拓扑把链路 down 传播到 A：
 *   周期 1 只关 B 的 PortA（A-B 链路），验证 link 保护本身可用；
 *   周期 2 关闭 B 的全部三层接口，link 保护失效，等 OSPF 重收敛到 A-E-C。
 * 两个周期都用 1 包/ms 打流，丢包数即约等于中断毫秒数。
 */
test("仅 link 保护时主下一跳设备整体下线，LFA 备份路径失效并记录流量丢包时间", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.14.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.15.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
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
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.23.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 1",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.2/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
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
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.35.2/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 100",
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
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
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
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.35.1/24",
    "ip ospf network point-to-point",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "ip ospf bfd",
    "ip ospf cost 100",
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

  // A/B 各有 3 条 OSPF BFD 会话；A 依赖 BFD 快速感知 B 的接口 shutdown。
  const bfdSessionsUp3 = new RegExp(
    "Session State : Up[\\s\\S]*Session State : Up[\\s\\S]*Session State : Up",
  );
  testHelper.ReadyCheckDutA("show bfd session detail", bfdSessionsUp3, 90_000);
  testHelper.ReadyCheckDutB("show bfd session detail", bfdSessionsUp3, 90_000);

  testHelper.ReadyCheckDutA("show ip ospf route", "3.3.3.3/32", 90_000);
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );

  // 基线必须证明当前只有 link 保护：备份下一跳为 D（10.0.14.2），
  // 且类型为 link，而不是绕开 B 的 link+node。
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
    120_000,
  );
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
    new RegExp("Protected by LFA\\s*:\\s*[1-9]\\d*"),
    new RegExp("3\\.3\\.3\\.3/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+\\S+\\s+2\\.2\\.2\\.2\\s+10\\.0\\.15\\.2"),
    true,
  );
  testHelper.ExecRetMatchDutA("show ip route 3.3.3.3", [
    new RegExp("\\*\\s+10\\.0\\.12\\.2,\\s+via"),
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
  ]);
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  // ---------------------------------------------------------------------
  // 周期 1：只关闭 A-B 链路，验证 link 保护本身可用（LFA 走 A-D-B-C）。
  // ---------------------------------------------------------------------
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
        burst_count: 6000,
        gap: 1,
        gap_unit: BurstGapUnit.MS,
        rate: 1000,
        rate_unit: BurstRateUnit.FRAME_PER_SEC,
      },
    },
    wait_time: 1000,
    wait_for_completion: false,
  });

  // PacketSender 启动后固定等待 3s 再返回；加 1s 延时后故障点约在
  // 发流开始后 4s，为链路保护和后续恢复留出足够观测窗口。
  testHelper.sleep(1000);

  // 统一在 B 上操作：只关闭 B 的 PortA（A-B 链路）。
  // A 通过 BFD 快速感知邻居中断，而不是依赖 SDN 拓扑传播链路 down。
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);

  // link 保护切换：A 到 C 的下一跳应变为 D 的 10.0.14.2。
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.14\\.2,\\s+via"),
    30_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  testHelper.sleep(10000);
  testHelper.stopStream(StreamPort.A);

  // 6000 - 50 = 5950；匹配数大于 5950 即丢包少于 50 个（<50ms）。
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setIPv4({
      src: "198.51.100.2",
      dst: "203.0.113.2",
    }),
    expected_count: GreaterThan(6000 - 50),
  });

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

  // ---------------------------------------------------------------------
  // 周期 2：同时关闭 B 的全部三层接口，模拟 B 设备整体下线。
  // BFD（3ms × 3）在约 9ms 内检测到 B 的链路中断，A 不必等待
  // OSPF Dead 定时器；但 A-D-B-C 备份路径也经过 B，link 保护仍无法
  // 修复，必须等待 OSPF 重新收敛到 A-E-C。
  // 1 包/ms 发送 12000 包，丢包数即约等于中断毫秒数。
  // ---------------------------------------------------------------------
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
        burst_count: 12000,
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

  // B 下线后邻居消失，原来的 link 保护明细必须被撤销。
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "10.0.12.2", 60_000, true);
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
    90_000,
    true,
  );

  // 只能依靠 OSPF 重收敛到 A-E-C，下一跳为 E 的 10.0.15.2。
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

  testHelper.sleep(12000);
  testHelper.stopStream(StreamPort.A);

  // BFD 把检测时间压到约 9ms，但 B 的 OSPF LSA 撤销/重收敛仍需数秒；
  // 实测约 5.9s。12000 - 7500 = 4500：接收数大于 4500 即 7.5s 内恢复，
  // 同时高于“故障前约 4000 包”的水平，避免未恢复时误判通过。
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setIPv4({
      src: "198.51.100.2",
      dst: "203.0.113.2",
    }),
    expected_count: GreaterThan(12000 - 7500),
  });

  // 恢复 B 的全部接口，邻居、主路径和 link 保护明细应回到基线。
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
  testHelper.ReadyCheckDutA("show ip ospf neighbor", "10.0.12.2", 120_000);
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 203.0.113.2",
    new RegExp("10\\.0\\.12\\.2,\\s+via"),
    90_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip ospf fast-reroute per-prefix",
    new RegExp("3\\.3\\.3\\.3/32\\s+link\\s+2\\.2\\.2\\.2\\s+10\\.0\\.14\\.2"),
    120_000,
  );
  testHelper.ReadyCheckDutA(
    "show ip route 3.3.3.3",
    new RegExp("repair path: 10\\.0\\.14\\.2 via"),
    90_000,
  );
  testHelper.ReadyCheckDutA("ping 3.3.3.3", " 0% packet loss", 60_000);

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
