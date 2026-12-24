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

test("UDP Helper 将入接口 UDP 广播转发为到 Server 的单播", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip udp-helper enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "ip udp-helper server 10.0.2.10",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    "arp 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.10", 30_000);

  // 目的端口 53（DNS）属于 udp-helper 默认端口
  const packet = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "255.255.255.255", proto: 17, ttl: 64 })
    .setUDP({ sport: 1000, dport: 53 })
    // 补足 UDP 负载，保证以太网帧长不小于 60 字节（不含 FCS），
    // 否则设备会将该广播报文计为 RBP（Received Bad Packets）而不转发。
    .setRaw({ payload: Buffer.alloc(32, 0x41) });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 5 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder()
      .setIPv4({ dst: "10.0.2.10", proto: 17 })
      .setUDP({ dport: 53 }),
    expected_count: 5,
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no arp 10.0.2.10");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ip udp-helper server 10.0.2.10");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("ip udp-helper disable");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
