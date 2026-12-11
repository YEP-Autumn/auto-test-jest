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

test("DHCP Relay 服务器组配置非法 IP 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("dhcp relay");
    const out = await dut.safeExec("dhcp-server 1 300.1.1.1");
    await dut.safeExec("end");
    await dut.safeExec("configure terminal");
    await dut.safeExec("no dhcp relay");
    await dut.safeExec("end");
    return /Invalid ip address|Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
