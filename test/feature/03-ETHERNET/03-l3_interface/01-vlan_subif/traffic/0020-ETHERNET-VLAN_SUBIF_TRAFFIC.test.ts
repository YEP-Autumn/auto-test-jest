import {
  DeviceARouteMac,
  LinkConstraint,
  PacketBuilder,
  Port,
  StreamPort,
  TestHelper,
  TransmitMode,
} from "@/utils";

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
 *
 */
test("测试设备支持配置VLAN子接口MTU", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "exit",
    `interface ${Port.A}.1`,
    "dot1q termination vid 100",
    "ip address 1.1.1.1/24",
    "exit",
    `interface ${Port.B}.1`,
    "dot1q termination vid 200",
    "ip address 2.2.2.1/24",
    "mtu 500",
    "exit",
    "arp 2.2.2.2 a.b.c",
    "ip route 10.10.10.0/24 2.2.2.2",
    "end",
  ]);

  /** For wait interface up */
  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    `Interface current state: UP`,
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}.1`,
    `Interface current state: UP`,
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}`,
    `Interface current state: UP`,
    1000 * 10,
  );
  testHelper.ReadyCheckDutA(
    `show interface ${Port.B}.1`,
    `Interface current state: UP`,
    1000 * 10,
  );
  testHelper.ExecRetMatchDutA(`show interface ${Port.B}.1`, [
    "The maximum transmit unit (MTU) is 500 bytes",
  ]);

  testHelper.ReadyCheckDutA("show ip route", "10.10.10.0/24", 60_000);

  function routePacket(fixedLen: number, expected: number) {
    testHelper.startCapture(StreamPort.B);

    testHelper.addPktSender({
      packet: new PacketBuilder()
        .setEthernet({
          dst: DeviceARouteMac,
          src: "00:00:00:44:55:66",
          type: 0x8100,
        })
        .setVLAN({ vlan: 100, type: 0x0800 })
        .setIPv4({
          src: "100.100.100.1",
          dst: "10.10.10.100",
        }),
      port: StreamPort.A,
      transmit_param: {
        mode: TransmitMode.STEP,
        param: { step_count: 10 },
        fixed_len: fixedLen,
      },
    });

    testHelper.addPktChecker({
      port: StreamPort.B,
      packet: new PacketBuilder()
        .setEthernet({
          dst: "a.b.c",
          src: DeviceARouteMac,
          type: 0x8100,
        })
        .setVLAN({ vlan: 200, type: 0x0800 })
        .setIPv4({
          src: "100.100.100.1",
          dst: "10.10.10.100",
        }),
      expected_count: expected,
    });
  }

  /** 未超过 MTU 的报文正常转发。 */
  routePacket(400, 10);

  /** 超过 MTU 的报文被丢弃，不会以分片形式转发。 */
  routePacket(1000, 0);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no interface ${Port.A}.1`,
    `no interface ${Port.B}.1`,
    `interface ${Port.A}`,
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "switchport",
    "exit",
    "no arp 2.2.2.2",
    "no ip route 10.10.10.0/24",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
