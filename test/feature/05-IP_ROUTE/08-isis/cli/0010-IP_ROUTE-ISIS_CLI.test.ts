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

test("创建 IS-IS 进程并配置 NET 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router isis",
    "net 49.0001.0000.0000.0001.00",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include isis",
    "router isis",
  );

  testHelper.CleanConfigDutA(["configure terminal", "no router isis", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
