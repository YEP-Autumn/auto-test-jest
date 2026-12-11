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

test("IPv6 静态 NULL0 路由安装为直接连接 null0", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 route 2001:db8:101::/64 null0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 route 2001:db8:101::/64", [
    "Routing entry for 2001:db8:101::/64",
    'Known via "static"',
    "directly connected, null0",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 route 2001:db8:101::/64 null0",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
