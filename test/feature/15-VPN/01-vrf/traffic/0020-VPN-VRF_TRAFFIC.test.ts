import {
  DeviceARouteMac,
  GreaterThan,
  DutHandle,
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
    LinkConstraint.one_device_topo_links_type_1,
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
 *  StreamPort.A <=> PortA--|  DUTA  |--PortB <=> StreamPort.B
 *                          +--------+
 */
test("不同 VRF 之间流量隔离，不跨 VRF 转发", async () => {
  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10" });

  // 转发后以太网目的 MAC 会被改写为下一跳 MAC，checker 只按 IP 字段匹配
  const checkPacket = new PacketBuilder().setIPv4({
    src: "10.0.1.10",
    dst: "10.0.2.10",
  });

  // 正向 baseline：两个接口先在默认 VRF 内，证明同拓扑、同报文可以路由转发
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    "arp 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.10", 30_000);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: checkPacket,
    expected_count: GreaterThan(0),
  });

  // 再将两个接口放入不同 VRF，验证跨 VRF 不转发
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "exit",
    "no arp 10.0.2.10",
    "ip vrf vpnA",
    "ip vrf vpnB",
    `interface ${Port.A}`,
    "ip vrf forwarding vpnA",
    "ip address 10.0.1.1/24",
    "exit",
    `interface ${Port.B}`,
    "ip vrf forwarding vpnB",
    "ip address 10.0.2.1/24",
    "exit",
    "arp vrf vpnA 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show ip arp vrf vpnA", "10.0.2.10", 30_000);

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: checkPacket,
    expected_count: 0,
  });

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no arp vrf vpnA 10.0.2.10");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no ip vrf forwarding");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip vrf forwarding");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("no ip vrf vpnA");
    await dut.safeExec("no ip vrf vpnB");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
