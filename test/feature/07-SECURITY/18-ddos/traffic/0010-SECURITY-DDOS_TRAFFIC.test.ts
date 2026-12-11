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
let floodBefore = 0;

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
test("ICMP 泛洪超过阈值后 DDoS 拦截统计增加", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip icmp intercept maxcount 100",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );

  const packet = new PacketBuilder()
    .setEthernet({
      dst: DeviceARouteMac,
      src: "00:00:00:11:22:33",
      type: 0x0800,
    })
    .setIPv4({ src: "192.168.10.10", dst: "192.168.10.1", proto: 1 })
    .setICMP({ type: 8, code: 0, id: 1, seq: 1 });

  // design:counter-baseline — 先记录发送前计数，再验证发送后增量
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out = await dut.safeExec("show ip-intercept statistics");
    const m = out.match(/Resist ICMP Flood packets number\s*:\s*(\d+)/i);
    floodBefore = m ? parseInt(m[1], 10) : 0;
    return true;
  });

  testHelper.addPktSender({
    port: StreamPort.A,
    packet,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 300 } },
  });
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    for (let i = 0; i < 30; i++) {
      const out = await dut.safeExec("show ip-intercept statistics");
      const m = out.match(/Resist ICMP Flood packets number\s*:\s*(\d+)/i);
      if (m && parseInt(m[1], 10) > floodBefore) return true;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return false;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "no ip icmp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
