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

test("IPv6 ACL 支持按序号删除规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 access-list v6a",
    "deny any 2001:db8::/48 any",
    "permit any any any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show access-list ipv6 v6a", [
    "ipv6 access-list v6a",
    "10 deny any 2001:db8::/48 any",
    "20 permit any any any",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 access-list v6a",
    "no sequence-num 10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show access-list ipv6 v6a",
    "deny any 2001:db8::/48 any",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show access-list ipv6 v6a",
    "20 permit any any any",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 access-list v6a",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
