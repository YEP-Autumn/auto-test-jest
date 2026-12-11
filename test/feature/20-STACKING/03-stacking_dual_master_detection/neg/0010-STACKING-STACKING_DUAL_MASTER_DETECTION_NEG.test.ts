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
 * Blocked：当前环境为单芯片设备，无法形成双主。
 * 原命令 `stack dual-master detection enable` 与实际 CLI 不一致，改为
 * `stack dual-active detect mode direct`；待堆叠设备后重写为双主检测/分裂合并用例。
 */
test.skip("当前测试环境无法验证 stack dual-active 检测（Blocked：需堆叠设备）", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("stack dual-active detect mode direct");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
