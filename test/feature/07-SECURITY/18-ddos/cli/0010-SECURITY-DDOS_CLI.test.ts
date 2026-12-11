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

test("配置 ICMP 拦截最大计数后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip icmp intercept maxcount 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include icmp",
    "ip icmp intercept maxcount 100",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip icmp intercept",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
