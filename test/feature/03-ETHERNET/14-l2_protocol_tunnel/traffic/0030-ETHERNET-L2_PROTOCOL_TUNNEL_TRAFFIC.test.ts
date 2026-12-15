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
    LinkConstraint.one_device_topo_links_type_1,
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

function stpPayload(): Buffer {
  return Buffer.concat([Buffer.from([0x42, 0x42, 0x03]), Buffer.alloc(35, 0)]);
}

test("l2protocol stp tunnel 将带 VLAN 的 STP 报文封装为 tunnel-dmac 并从上行口发出", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "no spanning-tree enable",
    "vlan database",
    "vlan 100",
    "exit",
    "ethernet evc evc1",
    "dot1q mapped-vlan 100",
    "exit",
    "l2protocol enable",
    "l2protocol tunnel-dmac 0100.0ccd.cdd0",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "l2protocol stp tunnel evc evc1",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "l2protocol uplink enable",
    "end",
  ]);

  // 带 VLAN 100 的 STP BPDU 从 tunnel 口进入
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "01:80:c2:00:00:00",
      src: "0011.2233.4455",
      type: 0x8100,
    })
    .setVLAN({ vlan: 100, type: 0x0042 })
    .setRaw({ payload: stpPayload() });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 100 } },
  });

  // 上行口应以 tunnel-dmac 为目的 MAC、SVLAN 100 发出
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({ dst: "0100.0ccd.cdd0" })
      .setVLAN({ vlan: 100 }),
    expected_count: 100,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no l2protocol stp");
    await dut.safeExec("switchport trunk allowed vlan remove 100");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no l2protocol uplink enable");
    await dut.safeExec("switchport trunk allowed vlan remove 100");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec("no l2protocol tunnel-dmac");
    await dut.safeExec("no l2protocol enable");
    await dut.safeExec("no ethernet evc evc1");
    await dut.safeExec("vlan database");
    await dut.safeExec("no vlan 100");
    await dut.safeExec("exit");
    await dut.safeExec("no spanning-tree enable");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
