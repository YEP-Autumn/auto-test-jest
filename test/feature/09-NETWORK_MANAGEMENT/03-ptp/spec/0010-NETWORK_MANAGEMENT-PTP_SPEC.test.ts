import { DutHandle, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper().init();
});

afterAll(async () => {
  await testHelper.destroy();
});

test("PTP priority1 边界 255 可配，256 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ptp priority1 255",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ptp", [
    "Priority1                   : 255",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("ptp priority1 256");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ptp priority1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
