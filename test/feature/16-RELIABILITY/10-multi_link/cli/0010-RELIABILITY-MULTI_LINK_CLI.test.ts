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

test("配置 Multi-Link TCN 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "multi-link tcn enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include multi-link",
    "multi-link tcn enable",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no multi-link tcn enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
