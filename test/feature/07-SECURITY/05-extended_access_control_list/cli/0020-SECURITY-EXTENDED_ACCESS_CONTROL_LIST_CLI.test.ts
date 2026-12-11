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

test("创建扩展 IPv4 访问控制列表并添加规则后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl3 extend",
    "10 permit tcp any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "ip access-list acl3 extend",
    "10 permit tcp any any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip access-list acl3 extend",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
