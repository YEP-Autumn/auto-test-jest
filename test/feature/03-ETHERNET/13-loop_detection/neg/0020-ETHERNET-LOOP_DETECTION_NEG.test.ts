import { DutHandle, Port, TestHelper } from "@/utils";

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

test("非法环路检测动作被拒绝，合法 trap 动作可配置", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("loopback-detect enable");
    const output = await dut.safeExec("loopback-detect action invalid");
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "loopback-detect enable",
    "loopback-detect action trap",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show loopback-detect", [
    `${Port.A}`,
    new RegExp(`${Port.A}\\s+trap\\s+NORMAL`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no loopback-detect action",
    "no loopback-detect enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
