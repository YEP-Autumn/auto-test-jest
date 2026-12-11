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

test("Hardware Monitor 阈值 high 必须大于 low", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const equal = await dut.safeExec(
      "hardware buffer-monitor micro-burst threshold low 100 high 100",
    );
    const reverse = await dut.safeExec(
      "hardware buffer-monitor micro-burst threshold low 101 high 100",
    );
    await dut.safeExec("end");
    return (
      /Threshold high should be bigger than low/.test(equal) &&
      /Threshold high should be bigger than low/.test(reverse)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
