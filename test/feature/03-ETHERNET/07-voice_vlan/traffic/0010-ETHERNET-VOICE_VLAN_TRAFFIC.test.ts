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

test("匹配默认 OUI 的 Voice VLAN 报文被转发并打上 Voice VLAN 与 CoS", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "voice vlan 100",
    "voice vlan security enable",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "voice vlan enable",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 100",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show voice vlan state",
    "Voice VLAN ID: 100",
    1000 * 10,
  );
  testHelper.sleep(2000);

  // 000f.e200.xxxx 属于系统默认语音 OUI
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "000f.e200.0001",
      type: 0x8100,
    })
    .setVLAN({ vlan: 100, type: 0x0800 })
    .setIPv4({ src: "10.0.0.2", dst: "10.0.0.3", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 5 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setEthernet({ dst: "0011.2233.4466" })
      .setVLAN({ vlan: 100, prio: 5, type: 0x0800 })
      .setIPv4({ src: "10.0.0.2", dst: "10.0.0.3", proto: 17 }),
    expected_count: 5,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no voice vlan enable");
    await dut.safeExec("switchport trunk allowed vlan remove 100");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("switchport trunk allowed vlan remove 100");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec("no voice vlan");
    await dut.safeExec("vlan database");
    await dut.safeExec("no vlan 100");
    await dut.safeExec("exit");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
