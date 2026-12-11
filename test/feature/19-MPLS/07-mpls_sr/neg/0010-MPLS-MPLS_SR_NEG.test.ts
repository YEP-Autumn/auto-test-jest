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
 * Blocked：COMMAND 手册 19.5.1 已定义 `static-sr-mpls adjacency`，
 * 但当前测试设备返回 % Invalid input，按环境能力不足标记 Blocked。
 * 待设备支持后改为正向配置与查询验证。
 */
test.skip("static-sr-mpls adjacency 在当前环境不可用（Blocked：设备不支持，手册已定义）", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec(
      "static-sr-mpls adjacency adj1 in-label 20 nexthop 12.1.1.2",
    );
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
