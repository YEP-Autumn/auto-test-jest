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

test("配置组播路由表项上限后 show ip mroute 显示对应阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast route-limit 1000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip mroute route-limit",
    "Max Multicast Route Limit Number: 1000",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip multicast route-limit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
