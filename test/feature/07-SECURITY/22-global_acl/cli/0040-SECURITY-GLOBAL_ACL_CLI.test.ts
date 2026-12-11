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

test("全局 ACL 关闭操作提示需重载生效", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("global-acl enable");
    await dut.safeExec("end");
    return true;
  });

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("no global-acl enable");
    await dut.safeExec("end");
    return /cannot take effect until the next reload/.test(output);
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
