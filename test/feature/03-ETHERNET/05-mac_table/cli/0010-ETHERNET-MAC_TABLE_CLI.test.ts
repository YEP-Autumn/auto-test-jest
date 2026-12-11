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

test("配置 MAC 地址表老化时间后运行配置包含对应参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mac-address-table aging-time 10",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mac-address-table",
    "mac-address-table aging-time 10",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mac-address-table aging-time",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
