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

test("配置启动诊断级别后 show diagnostic bootup level 显示下次生效级别", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "diagnostic bootup level minimal",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show diagnostic bootup level",
    "The next running bootup diag level is minimal",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no diagnostic bootup level",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show diagnostic bootup level",
    "The next running is no diagnostic bootup level",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
