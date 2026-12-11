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

test("配置 HTTP SSL 最小 TLS 版本后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "http server ssl minimum-version tls-1-1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include http server ssl",
    "http server ssl minimum-version tls-1-1",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no http server ssl minimum-version",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include http server ssl",
    "http server ssl minimum-version tls-1-1",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
