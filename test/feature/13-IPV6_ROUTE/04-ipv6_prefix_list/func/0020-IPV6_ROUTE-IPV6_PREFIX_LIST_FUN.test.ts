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

test("IPv6 Prefix-list 可作为 Route Map 匹配条件", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 prefix-list pl_v6 seq 10 permit 2001:db8::/32 le 48",
    "route-map rm_v6 permit 10",
    "match ipv6 address prefix-list pl_v6",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map rm_v6", [
    "route-map rm_v6, permit, sequence 10",
    "ipv6 address prefix-list pl_v6",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no route-map rm_v6",
    "no ipv6 prefix-list pl_v6",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
