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

test("配置 IPv6 组播路由表项上限后查询显示对应阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 multicast route-limit 1000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ipv6 mroute route-limit",
    "IPv6 Max Multicast Route Limit Number: 1000",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 multicast route-limit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
