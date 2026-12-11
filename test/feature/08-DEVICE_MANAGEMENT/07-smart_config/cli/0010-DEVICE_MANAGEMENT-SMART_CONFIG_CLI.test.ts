import { TestHelper } from "@/utils";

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

test("使能 Smart Config 初始部署后配置查询显示 on", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "smart-config initial-switch-deployment",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show smart-config config",
    "initial-switch-deployment: on",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no smart-config initial-switch-deployment",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show smart-config config",
    "initial-switch-deployment: off",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
