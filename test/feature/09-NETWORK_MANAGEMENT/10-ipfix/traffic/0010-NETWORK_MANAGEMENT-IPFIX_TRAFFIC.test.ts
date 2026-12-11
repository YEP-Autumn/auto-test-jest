import {
  GreaterThan,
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

test("IPFIX 对入接口流量采样并向 Collector 发送流记录", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix recorder rec1",
    "match ipv4 source address",
    "match ipv4 destination address",
    "match transport source-port",
    "match transport destination-port",
    "collect counter bytes",
    "collect counter packets",
    "exit",
    "ipfix sampler smp1",
    "exit",
    "ipfix exporter exp1",
    "destination 10.0.2.10",
    `source interface ${Port.B}`,
    "flow data timeout 1",
    "template data timeout 1",
    "event flow start",
    "event flow end timeout",
    "exit",
    "ipfix monitor mon1",
    "recorder rec1",
    "exporter exp1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "ipfix monitor input mon1 sampler smp1",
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
    1000 * 15,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: "0011.2233.4466",
      src: "0011.2233.4455",
      type: 0x0800,
    })
    .setIPv4({ src: "10.0.1.10", dst: "10.0.2.10", proto: 17 })
    .setUDP({ sport: 1000, dport: 2000 });

  testHelper.startCapture(StreamPort.B);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 100 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setUDP({ dport: 2055 }),
    expected_count: GreaterThan(0),
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no arp 10.0.2.10");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no ipfix monitor input");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec(`interface ${Port.B}`);
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("exit");
    await dut.safeExec("no ipfix monitor mon1");
    await dut.safeExec("no ipfix exporter exp1");
    await dut.safeExec("no ipfix sampler smp1");
    await dut.safeExec("no ipfix recorder rec1");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
