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

test("IPv6 静态路由支持管理距离 200 并显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 route 2001:db8:102::/64 2001:db8::2 200",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ipv6 route",
    "ipv6 route 2001:db8:102::/64 2001:db8::2 200",
  );
  testHelper.ExecRetMatchDutA("show ipv6 route 2001:db8:102::/64", [
    "Routing entry for 2001:db8:102::/64",
    "distance 200",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 route 2001:db8:102::/64 2001:db8::2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
