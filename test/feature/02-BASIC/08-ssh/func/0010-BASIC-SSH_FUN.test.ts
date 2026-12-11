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

test("SSH 服务认证重试次数可配置并在状态查询中生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip ssh server authentication-retries 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip ssh server status",
    "Authentication retries: 3 time(s)",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip ssh server authentication-retries",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip ssh server status",
    "Authentication retries: 6 time(s)",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
