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

test("Loopback 接口不允许配置 MTU", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("interface loopback3");
    await dut.safeExec("ip address 10.255.255.4/32");
    const output = await dut.safeExec("mtu 1400");
    await dut.safeExec("exit");
    await dut.safeExec("no interface loopback3");
    await dut.safeExec("end");
    return /MTU can not set on loopback interface/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
