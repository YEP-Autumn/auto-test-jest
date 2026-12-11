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

test("设备管理环境查询非法参数被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out = await dut.safeExec("show environment bogus");
    return /Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
