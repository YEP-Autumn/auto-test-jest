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

test("VARP 虚拟 IP 的 ARP 请求返回虚拟 MAC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip virtual-router mac 000a.000a.000a",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.20.1/24",
    "ip virtual-router address 10.10.20.254",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}`,
    "Interface current state: UP",
    1000 * 15,
  );
  testHelper.sleep(2000);

  const request = new PacketBuilder()
    .setEthernet({
      dst: "ff:ff:ff:ff:ff:ff",
      src: "0011.2233.4455",
      type: 0x0806,
    })
    .setARP({
      op: 1,
      hwsrc: "0011.2233.4455",
      psrc: "10.10.20.10",
      hwdst: "0000.0000.0000",
      pdst: "10.10.20.254",
    });

  const reply = new PacketBuilder()
    .setEthernet({ dst: "0011.2233.4455" })
    .setARP({
      op: 2,
      hwsrc: "000a.000a.000a",
      psrc: "10.10.20.254",
      pdst: "10.10.20.10",
    });

  testHelper.startCapture(StreamPort.A);
  testHelper.addPktSender({
    port: StreamPort.A,
    packet: request,
    transmit_param: { mode: TransmitMode.STEP, param: { step_count: 3 } },
  });
  testHelper.addPktChecker({
    port: StreamPort.A,
    packet: reply,
    expected_count: GreaterThan(0),
  });

  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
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
