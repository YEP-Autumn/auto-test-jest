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

test("组播路由表项上限支持边界值 1 并可恢复默认", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip multicast route-limit 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip mroute route-limit", [
    "Max Multicast Route Limit Number: 1",
    "Multicast Route Limit Warning Threshold: 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip multicast route-limit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ip mroute route-limit",
    "Max Multicast Route Limit Number: 1",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
