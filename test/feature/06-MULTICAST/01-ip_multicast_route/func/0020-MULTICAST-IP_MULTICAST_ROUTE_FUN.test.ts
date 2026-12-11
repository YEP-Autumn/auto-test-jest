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

test("show ip mroute count 与组播资源统计字段可查询", async () => {
  testHelper.ExecRetMatchDutA("show ip mroute count", [
    "IP Multicast Statistics",
    "Total 0 routes",
    "Route limit/Route threshold:",
  ]);
  testHelper.ExecRetMatchDutA("show ip multicast groups count", [
    "multicast group record count:",
    "multicast max record count:",
  ]);
  testHelper.ExecRetMatchDutA("show resource mcast", [
    "MCAST",
    "Mcast Entry",
    "Mcast Member",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
