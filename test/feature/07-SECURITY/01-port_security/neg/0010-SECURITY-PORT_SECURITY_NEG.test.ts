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

test("端口安全违规动作支持 errdisable，非法 shutdown 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport port-security",
    "switchport port-security violation errdisable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport port-security violation errdisable",
  );

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const output = await dut.safeExec(
      "switchport port-security violation shutdown",
    );
    await dut.safeExec("end");
    return /Invalid input/.test(output);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport port-security violation",
    "no switchport port-security",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
