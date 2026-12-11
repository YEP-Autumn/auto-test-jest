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

test("PIM-SM 静态 RP 下组播流量跨设备经共享树转发到接收侧", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast-routing",
    "ip pim rp-address 10.0.12.1",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.1/24",
    "ip pim sparse-mode",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "ip pim sparse-mode",
    "exit",
    "ip route 192.168.20.0/24 10.0.12.2",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    "ip multicast-routing",
    "ip pim rp-address 10.0.12.1",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.12.2/24",
    "ip pim sparse-mode",
    "exit",
    `interface ${Port.B}`,
    "shutdown",
    "exit",
    `interface ${Port.D}`,
    "no switchport",
    "ip address 192.168.20.1/24",
    "ip pim sparse-mode",
    "ip igmp static-group 239.1.1.1",
    "exit",
    "ip route 192.168.10.0/24 10.0.12.1",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutB(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ReadyCheckDutA(
    "show ip pim sparse-mode neighbor",
    "10.0.12.2",
    1000 * 30,
  );
  testHelper.ReadyCheckDutB(
    "show ip pim sparse-mode neighbor",
    "10.0.12.1",
    1000 * 30,
  );
  testHelper.ReadyCheckDutA(
    "show ip pim sparse-mode rp mapping",
    "RP: 10.0.12.1",
    1000 * 10,
  );
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "01:00:5e:01:01:01",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "239.1.1.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  const expected = new PacketBuilder()
    .setEthernet({ dst: "01:00:5e:01:01:01", type: 0x0800 })
    .setIPv4({ src: "192.168.10.10", dst: "239.1.1.1", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  // 预热，触发 PIM-SM 源注册与共享树建立
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 5 } },
  });
  testHelper.ReadyCheckDutB(
    "show ip mroute",
    new RegExp("239\\.1\\.1\\.1"),
    30_000,
  );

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
    await dut.safeExec("no ip route 192.168.20.0/24 10.0.12.2");
    await dut.safeExec(`interface ${Port.D}`);
    await dut.safeExec("no ip pim sparse-mode");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no shutdown");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip pim sparse-mode");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("no ip pim rp-address 10.0.12.1");
    await dut.safeExec("ip multicast-routing");
    await dut.safeExec("end");
    return true;
  }, true);

  testHelper.ExecCustomDutB(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip route 192.168.10.0/24 10.0.12.1");
    await dut.safeExec(`interface ${Port.D}`);
    await dut.safeExec("no ip igmp static-group 239.1.1.1");
    await dut.safeExec("no ip pim sparse-mode");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no shutdown");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip pim sparse-mode");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("no ip pim rp-address 10.0.12.1");
    await dut.safeExec("ip multicast-routing");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
