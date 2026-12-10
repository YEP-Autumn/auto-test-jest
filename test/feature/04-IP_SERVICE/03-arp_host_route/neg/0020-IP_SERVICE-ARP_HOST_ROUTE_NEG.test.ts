import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("ARP Host Route 与 ARP Probe 命令不被当前版本支持", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const hostRoute = await dut.safeExec("ip arp host-route enable");
    const probe = await dut.safeExec("arp probe enable");
    await dut.safeExec("end");
    return /Invalid input/.test(hostRoute) && /Invalid input/.test(probe);
  });

  testHelper.ExecRetMatchDutA("show ip route 10.99.99.99/32", "Network not in table");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
