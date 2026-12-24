import {
  BurstGapUnit,
  BurstRateUnit,
  DeviceARouteMac,
  DeviceBRouteMac,
  Between,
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

test("BGP 路由连续震荡恢复后测试仪流量应恢复转发且丢包数符合阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.13.1/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 192.0.2.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 weight 200",
    "neighbor 10.0.13.2 remote-as 65002",
    "neighbor 10.0.13.2 weight 100",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.13.2/24",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "no shutdown",
    "ip address 198.51.100.1/24",
    "exit",
    "arp 198.51.100.10 2.2.2",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.13.1 remote-as 65001",
    "network 198.51.100.0/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.13.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp 198.51.100.0/24",
    new RegExp("10\\.0\\.12\\.2 from"),
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp 198.51.100.0/24",
    new RegExp("10\\.0\\.13\\.2 from"),
    60000,
  );
  testHelper.ReadyCheckDutB("show ip arp", "198.51.100.10", 30000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "192.0.2.10", dst: "198.51.100.10" })
    .setUDP({ sport: 1000, dport: 2000 });
  const expected = new PacketBuilder()
    .setEthernet({ dst: "2.2.2", src: DeviceBRouteMac, type: 0x0800 })
    .setIPv4({ src: "192.0.2.10", dst: "198.51.100.10" })
    .setUDP({ sport: 1000, dport: 2000 });

  for (let i = 0; i < 3; i++) {
    testHelper.ExecConfigDutB([
      "configure terminal",
      "router bgp 65002",
      "neighbor 10.0.12.1 shutdown",
      "end",
    ]);
    testHelper.ReadyCheckDutA(
      "show ip route 198.51.100.0/24",
      "10.0.13.2",
      10000,
    );
    testHelper.sleep(500);
    testHelper.ExecConfigDutB([
      "configure terminal",
      "router bgp 65002",
      "no neighbor 10.0.12.1 shutdown",
      "end",
    ]);
    testHelper.ReadyCheckDutA(
      "show ip bgp neighbors 10.0.12.2",
      "BGP state = Established",
      30000,
    );
    testHelper.ReadyCheckDutA(
      "show ip route 198.51.100.0/24",
      "10.0.12.2",
      30000,
    );
    testHelper.sleep(500);
  }
  testHelper.ReadyCheckDutA(
    "show ip bgp 198.51.100.0/24",
    new RegExp("10\\.0\\.12\\.2 from[\\s\\S]*best"),
    30000,
  );
  // 震荡恢复后再发流，验证恢复后的转发能力与丢包阈值。
  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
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
  testHelper.sleep(3000);
  testHelper.stopStream(StreamPort.A);
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: Between(4500, 5000),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no arp 198.51.100.10",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.D}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
