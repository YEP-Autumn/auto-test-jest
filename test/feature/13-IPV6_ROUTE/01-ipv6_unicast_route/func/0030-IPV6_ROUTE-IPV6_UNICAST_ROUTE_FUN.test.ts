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

test("删除 IPv6 静态路由后配置与路由表同步移除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 route 2001:db8:103::/64 2001:db8::2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ipv6 route",
    "ipv6 route 2001:db8:103::/64 2001:db8::2",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no ipv6 route 2001:db8:103::/64 2001:db8::2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ipv6 route",
    "2001:db8:103::/64",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show ipv6 route 2001:db8:103::/64",
    "Network not in table",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
