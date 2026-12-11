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

test("配置 IPv6 Prefix-list 后详细查询显示序列与匹配规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 prefix-list test seq 1 deny 2001:db8::1/32 le 48",
    "ipv6 prefix-list test permit any",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 prefix-list detail", [
    "ipv6 prefix-list test:",
    "seq 1 deny 2001:db8::1/32 le 48",
    "seq 5 permit any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 prefix-list test",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
