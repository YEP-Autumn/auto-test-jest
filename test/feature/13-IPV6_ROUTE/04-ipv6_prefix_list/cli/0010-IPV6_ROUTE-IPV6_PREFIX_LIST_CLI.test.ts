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

test("删除 IPv6 prefix-list 后配置与查询同步清除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 prefix-list p7 permit 2001:db8::/32",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include prefix-list",
    "ipv6 prefix-list p7",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ipv6 prefix-list p7",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include prefix-list",
    "ipv6 prefix-list p7",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
