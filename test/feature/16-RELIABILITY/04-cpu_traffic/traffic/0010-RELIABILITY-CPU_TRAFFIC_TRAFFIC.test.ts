import {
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
let arpBefore = 0;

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

test("CPU 流量统计记录上送 CPU 的 ARP 报文", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "cpu-traffic-limit reason arp rate 10",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.1.1/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 10,
  );

  const arp = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.0.1.10",
      hwdst: "0000.0000.0000",
      pdst: "10.0.1.1",
    });

  // design:counter-baseline — 先记录发送前计数，再验证发送后增量
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out = await dut.safeExec("show cpu traffic-statistics receive all");
    const m = out.match(/\barp\s+(\d+)/i);
    arpBefore = m ? parseInt(m[1], 10) : 0;
    return true;
  });

  testHelper.addPktSender({
    port: StreamPort.A,
    packet: arp,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 100 } },
  });
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    for (let i = 0; i < 30; i++) {
      const out = await dut.safeExec("show cpu traffic-statistics receive all");
      const m = out.match(/\barp\s+(\d+)/i);
      if (m && parseInt(m[1], 10) > arpBefore) return true;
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
    "no cpu-traffic-limit reason arp rate",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
