import {
  DeviceARouteMac,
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
    LinkConstraint.two_devices_topo_links_type_4,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("RIPng 学到的 IPv6 前缀可跨设备转发流量", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "timers basic 5 15 10",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:12::1/64",
    "ipv6 router rip",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ipv6 address 2001:10::1/64",
    "ipv6 router rip",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ipv6 enable",
    "router ipv6 rip",
    "timers basic 5 15 10",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:12::2/64",
    "ipv6 router rip",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ipv6 address 2001:20::1/64",
    "ipv6 router rip",
    "exit",
    "ipv6 neighbor 2001:20::10 0002.0002.0002",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ipv6 route 2001:20::/64",
    new RegExp('Known via "rip"'),
    1000 * 60,
  );
  testHelper.ReadyCheckDutB(
    "show ipv6 route 2001:10::/64",
    new RegExp('Known via "rip"'),
    1000 * 60,
  );
  testHelper.ReadyCheckDutB("show ipv6 neighbor", "2001:20::10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x86dd,
    })
    .setIPv6({ src: "2001:10::10", dst: "2001:20::10", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  // B 侧为最终主机配置静态邻居 0002.0002.0002
  const expected = new PacketBuilder()
    .setEthernet({ dst: "0002.0002.0002", type: 0x86dd })
    .setIPv6({ src: "2001:10::10", dst: "2001:20::10", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: 10,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no router ipv6 rip");
    await dut.safeExec(`interface ${Port.D}`);
    await dut.safeExec("no ipv6 router rip");
    await dut.safeExec("no ipv6 address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ipv6 router rip");
    await dut.safeExec("no ipv6 address");
    await dut.safeExec("switchport");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return true;
  }, true);

  testHelper.ExecCustomDutB(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ipv6 neighbor 2001:20::10");
    await dut.safeExec("no router ipv6 rip");
    await dut.safeExec(`interface ${Port.D}`);
    await dut.safeExec("no ipv6 router rip");
    await dut.safeExec("no ipv6 address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ipv6 router rip");
    await dut.safeExec("no ipv6 address");
    await dut.safeExec("switchport");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
