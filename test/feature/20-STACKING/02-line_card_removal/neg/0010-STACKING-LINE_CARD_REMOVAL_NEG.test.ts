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
 * Blocked：当前环境为单芯片设备，无线卡可移除。
 * 原命令 `stack linecard remove` 与实际 CLI 不一致，改为 `stack release slot`；
 * 待堆叠/多线卡设备后重写为真实线卡移除用例。
 */
test.skip("当前测试环境无法验证 stack release slot（Blocked：需多线卡设备）", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("stack release slot 1");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
