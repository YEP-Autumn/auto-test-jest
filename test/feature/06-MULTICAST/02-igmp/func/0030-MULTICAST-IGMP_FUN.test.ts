import { Port, TestHelper } from "@/utils";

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

test("IGMP 接口限制与组计数可配置查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.90.1.1/24",
    "ip igmp limit 100",
    "ip igmp last-member-query-count 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "ip igmp limit 100",
  );
  testHelper.ExecRetMatchDutA("show ip igmp interface", [
    "IGMP interface limit is 100",
    "Last memeber query count is 2",
  ]);
  testHelper.ExecRetMatchDutA("show ip igmp groups count", [
    "Dynamic multicast groups count:",
    "Static multicast groups count:",
    "Total multicast groups count:",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip igmp last-member-query-count",
    "no ip igmp limit",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
