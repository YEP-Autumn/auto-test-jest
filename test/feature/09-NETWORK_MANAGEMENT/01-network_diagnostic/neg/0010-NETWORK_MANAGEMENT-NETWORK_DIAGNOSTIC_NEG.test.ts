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

test("非法 ping 目标地址被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const output = await dut.safeExec("ping 300.1.1.1");
    return /Invalid input|Bad IP address|Temporary failure|name resolution/.test(
      output,
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
