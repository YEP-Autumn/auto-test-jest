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

test("Storm-Control 非法 level 200 被拒绝且合法 level 100 可配置", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    const output = await dut.safeExec("storm-control broadcast level 200");
    await dut.safeExec("end");
    return /Invalid level value/.test(output);
  });

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "storm-control broadcast level 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "storm-control broadcast level 100",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no storm-control broadcast",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
