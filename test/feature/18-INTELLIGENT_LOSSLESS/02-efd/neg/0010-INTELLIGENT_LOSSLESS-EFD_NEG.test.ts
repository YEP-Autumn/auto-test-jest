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

test("EFD 非法 Detect speed 0 与最小包长 0 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const speed = await dut.safeExec("efd detect speed 0");
    const size = await dut.safeExec("efd detect min-pkt-size 0");
    await dut.safeExec("end");
    return /Invalid input/.test(speed) && /Invalid input/.test(size);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
