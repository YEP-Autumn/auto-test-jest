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

test("配置前缀列表后 show ip prefix-list 显示序列与匹配规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip prefix-list test seq 1 deny 10.0.0.0/8 le 16",
    "ip prefix-list test permit any",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip prefix-list", [
    "ip prefix-list test: 2 entries",
    "seq 1 deny 10.0.0.0/8 le 16",
    "seq 5 permit any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip prefix-list test",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
