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

// Blocked：当前设备/profile 下 `mvr6 group` 返回
// "% Specify Groups number reached profile limitation"，即使 count=1 也无法配置。
// 待切换支持 MVR6 group 的 profile 或释放组表资源后恢复执行。
test.skip("MVR6 将源 VLAN 的 IPv6 组播流量复制到接收 VLAN 的静态组成员端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "no ipv6 multicast-routing",
    "ipv6 mld snooping",
    "vlan database",
    "vlan 111",
    "vlan 10",
    "exit",
    "interface vlan111",
    "exit",
    "interface vlan10",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 111",
    "exit",
    `interface ${Port.B}`,
    "switchport mode access",
    "switchport access vlan 10",
    "exit",
    "ipv6 mld snooping vlan 111",
    "ipv6 mld snooping vlan 10",
    `ipv6 mld snooping vlan 10 static-group ff3e::1 interface ${Port.B}`,
    "mvr6",
    "mvr6 vlan 111",
    "mvr6 group ff3e::1 1",
    "mvr6 source-address fe80::1",
    `interface ${Port.A}`,
    "mvr6 type source",
    "exit",
    `interface ${Port.B}`,
    "mvr6 type receiver vlan 10",
    "end",
  ]);

  testHelper.ReadyCheckDutA("show mvr6", "MVR6 Running: TRUE", 1000 * 20);
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "33:33:00:00:00:01",
      src: "0011.2233.4455",
      type: 0x86dd,
    })
    .setIPv6({ src: "2001::2", dst: "ff3e::1", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  // MVR6 复制时会重写源 MAC 为设备 MAC，断言忽略源 MAC
  const expected = new PacketBuilder()
    .setEthernet({ dst: "33:33:00:00:00:01", type: 0x86dd })
    .setIPv6({ src: "2001::2", dst: "ff3e::1", nh: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: expected,
    expected_count: 10,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no mvr6 type");
    await dut.safeExec("no switchport access vlan");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no mvr6 type");
    await dut.safeExec("no switchport access vlan");
    await dut.safeExec("switchport mode access");
    await dut.safeExec("exit");
    await dut.safeExec("no mvr6 group ff3e::1 1");
    await dut.safeExec("no mvr6 source-address");
    await dut.safeExec("no mvr6");
    await dut.safeExec(
      `no ipv6 mld snooping vlan 10 static-group ff3e::1 interface ${Port.B}`,
    );
    await dut.safeExec("no ipv6 mld snooping vlan 10");
    await dut.safeExec("no ipv6 mld snooping vlan 111");
    await dut.safeExec("no ipv6 mld snooping");
    await dut.safeExec("no interface vlan111");
    await dut.safeExec("no interface vlan10");
    await dut.safeExec("vlan database");
    await dut.safeExec("no vlan 111");
    await dut.safeExec("no vlan 10");
    await dut.safeExec("exit");
    await dut.safeExec("ipv6 multicast-routing");
    await dut.safeExec("no ipv6 enable");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
