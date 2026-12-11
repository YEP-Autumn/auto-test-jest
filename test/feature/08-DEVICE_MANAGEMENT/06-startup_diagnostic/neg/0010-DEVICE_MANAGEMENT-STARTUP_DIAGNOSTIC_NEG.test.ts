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

test("启动诊断级别支持 complete，非法级别被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "diagnostic bootup level complete",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show diagnostic bootup level",
    "The next running bootup diag level is complete",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("diagnostic bootup level invalid");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no diagnostic bootup level",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
