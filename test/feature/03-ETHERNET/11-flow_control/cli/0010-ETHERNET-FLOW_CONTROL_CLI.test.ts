import { Port, TestHelper } from "@/utils";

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

test("接口配置流控收发后运行配置包含对应参数，关闭后恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "flowcontrol send on",
    "flowcontrol receive on",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "flowcontrol send on",
    "flowcontrol receive on",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "flowcontrol send off",
    "flowcontrol receive off",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    ["flowcontrol send on", "flowcontrol receive on"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
