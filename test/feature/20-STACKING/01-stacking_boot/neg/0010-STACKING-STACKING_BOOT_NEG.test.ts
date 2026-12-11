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

/**
 * Blocked：当前环境为单芯片设备，无法组建堆叠。
 * 仅验证“命令被拒绝”不能证明堆叠行为，需堆叠设备后重写为组建/主备/双主用例。
 */
test.skip("当前测试环境无法组建堆叠，stack enable 被拒绝（Blocked：需堆叠设备）", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("stack enable");
    await dut.safeExec("end");
    return /cannot be stack enable|Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
