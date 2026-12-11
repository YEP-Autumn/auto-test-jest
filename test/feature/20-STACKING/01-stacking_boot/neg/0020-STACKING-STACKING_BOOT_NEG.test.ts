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
 * 原命令 `stack member` / `stack priority` 与实际 CLI 不一致，会因语法错误而“通过”；
 * 这里改为正确的 `stack slot` 语法，并标记 Blocked，待堆叠设备后重写。
 */
test.skip("当前测试环境无法验证 stack slot 与 priority（Blocked：需堆叠设备）", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const member = await dut.safeExec("stack slot 2");
    const priority = await dut.safeExec("stack slot 2 priority 200");
    await dut.safeExec("end");
    return /Invalid input/.test(member) && /Invalid input/.test(priority);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
