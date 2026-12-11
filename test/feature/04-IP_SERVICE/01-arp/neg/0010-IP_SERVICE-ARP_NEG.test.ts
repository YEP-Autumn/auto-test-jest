import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("非法静态 ARP 的组播 MAC、广播/组播 IP 与非法 MAC 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const multicastMac = await dut.safeExec("arp 10.31.7.20 0100.5e00.0001");
    const broadcastIp = await dut.safeExec(
      "arp 255.255.255.255 0800.0900.1834",
    );
    const multicastIp = await dut.safeExec("arp 224.0.0.1 0800.0900.1834");
    const badMac = await dut.safeExec("arp 10.31.7.21 bad.mac");
    await dut.safeExec("end");
    return (
      /Invalid mac address/.test(multicastMac) &&
      /Invalid IP address/.test(broadcastIp) &&
      /Invalid IP address/.test(multicastIp) &&
      /Unable to translate mac address/.test(badMac)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
