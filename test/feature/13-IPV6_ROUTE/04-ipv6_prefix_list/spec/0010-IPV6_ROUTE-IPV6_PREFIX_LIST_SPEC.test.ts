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

test("IPv6 prefix-list 支持 seq 与 le 范围", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 prefix-list p6 seq 10 permit 2001:db8::/32 le 64",
    "ipv6 prefix-list p6 seq 20 deny 2001:db8:1::/48 le 64",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 prefix-list p6", [
    "ipv6 prefix-list p6: 2 entries",
    "seq 10 permit 2001:db8::/32 le 64",
    "seq 20 deny 2001:db8:1::/48 le 64",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 prefix-list p6",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
