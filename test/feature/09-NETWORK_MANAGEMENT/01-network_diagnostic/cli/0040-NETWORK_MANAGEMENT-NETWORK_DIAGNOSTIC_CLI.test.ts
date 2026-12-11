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

test("ping 广播地址与 0.0.0.0 返回网络不可达", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const broadcast = await dut.safeExec("ping 255.255.255.255");
    const zero = await dut.safeExec("ping 0.0.0.0");
    return (
      /Network is unreachable/.test(broadcast) &&
      /Network is unreachable/.test(zero)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
