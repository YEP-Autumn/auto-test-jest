import {
  DeviceARouteMac,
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
test("同一 VRF 内跨接口三层流量正常转发", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpnA",
    `interface ${Port.A}`,
    "no switchport",
    "ip vrf forwarding vpnA",
    "ip address 10.0.1.1/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip vrf forwarding vpnA",
    "ip address 10.0.2.1/24",
    "exit",
    "arp vrf vpnA 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA("show ip arp vrf vpnA", "10.0.2.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10" });

  const expected = new PacketBuilder()
    .setEthernet({
      dst: "2.2.2",
      src: DeviceARouteMac,
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10" });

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
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
