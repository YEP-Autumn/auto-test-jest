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

test("IPv6 ACL 支持 deny/permit 规则并可按名称查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 access-list tc_v6",
    "10 deny any 2001:db8::/48 any",
    "20 permit any any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list ipv6 tc_v6", [
    "ipv6 access-list tc_v6",
    "10 deny any 2001:db8::/48 any",
    "20 permit any any any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 access-list tc_v6",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
