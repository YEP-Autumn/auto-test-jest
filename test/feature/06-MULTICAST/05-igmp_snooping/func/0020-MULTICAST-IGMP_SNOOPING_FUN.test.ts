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

test("IGMP Snooping 支持查询参数与静态组配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip igmp snooping",
    "ip igmp snooping vlan 1",
    "ip igmp snooping query-interval 100",
    "ip igmp snooping query-max-response-time 5",
    `ip igmp snooping vlan 1 static-group 239.1.1.1 interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include igmp snooping", [
    "ip igmp snooping query-max-response-time 5",
    "ip igmp snooping query-interval 100",
    `ip igmp snooping vlan 1 static-group 239.1.1.1 interface ${Port.B}`,
  ]);
  testHelper.ExecRetMatchDutA("show ip igmp snooping groups", [
    "239.1.1.1",
    Port.B,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no ip igmp snooping vlan 1 static-group 239.1.1.1 interface ${Port.B}`,
    "no ip igmp snooping query-max-response-time",
    "no ip igmp snooping query-interval",
    "no ip igmp snooping vlan 1",
    "no ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
