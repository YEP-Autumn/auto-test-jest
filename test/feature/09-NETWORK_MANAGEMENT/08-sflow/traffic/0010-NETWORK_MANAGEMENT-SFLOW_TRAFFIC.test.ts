import {
  DeviceARouteMac,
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

test("sFlow 计数器采样向 Collector 发送 UDP 6343 数据报", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "sflow enable",
    "sflow agent ip 10.0.2.1",
    "sflow collector 10.0.2.10 6343",
    "sflow counter interval 1",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "sflow flow-sampling rate 8192",
    "sflow flow-sampling enable input",
    "sflow counter-sampling enable",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "ip address 10.0.2.1/24",
    "exit",
    "arp 10.0.2.10 2.2.2",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show sflow",
    new RegExp(`${Port.A}\\s+Enable\\s+Enable\\s+Input\\s+8192`),
    1000 * 15,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    "Interface current state: UP",
    1000 * 15,
  );
  testHelper.ReadyCheckDutA("show ip arp", "10.0.2.10", 30_000);

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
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
  // sFlow 采样/发送周期，等待样本报文到达抓包口
  testHelper.sleep(3000);
  testHelper.addPktChecker({
    port: StreamPort.B,
    packet: new PacketBuilder().setUDP({ dport: 6343 }),
    expected_count: GreaterThan(0),
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no arp 10.0.2.10",
    `interface ${Port.A}`,
    "no sflow counter-sampling enable",
    "no sflow flow-sampling enable input",
    "no sflow flow-sampling rate",
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "no sflow collector 10.0.2.10 6343",
    "no sflow agent ip",
    "no sflow enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
