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

test("IPv6 ACL CLI 创建与删除后运行配置一致", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 access-list acl6_cli",
    "10 permit any any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "ipv6 access-list acl6_cli",
    "10 permit any any any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 access-list acl6_cli",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
