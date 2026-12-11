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

test("VARP 虚拟 MAC 可被设备接收并将报文路由到其他三层接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip virtual-router mac 000a.000a.000a",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.20.1/24",
    "ip virtual-router address 10.10.20.254",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.10.21.1/24",
    "exit",
    "arp 10.10.21.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    "Interface current state: UP",
    1000 * 15,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.10.21.10", 30_000);

  // 源主机把 VARP 虚拟 MAC 当作网关 MAC
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "000a.000a.000a",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.10.20.10", dst: "10.10.21.10", proto: 17, ttl: 64 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 10 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setIPv4({ src: "10.10.20.10", dst: "10.10.21.10", proto: 17 })
      .setUDP({ dport: 2000 }),
    expected_count: 10,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no arp 10.10.21.10");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip virtual-router address 10.10.20.254");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("no ip virtual-router mac");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
