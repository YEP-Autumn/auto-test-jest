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

test("IGMP Snooping 支持 VLAN 级 fast-leave 与 querier", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip igmp snooping",
    "ip igmp snooping vlan 1",
    "ip igmp snooping vlan 1 fast-leave",
    "ip igmp snooping vlan 1 querier",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include igmp snooping", [
    "ip igmp snooping vlan 1 fast-leave",
    "ip igmp snooping vlan 1 querier",
  ]);
  testHelper.ExecRetMatchDutA("show ip igmp snooping global", [
    "Global Igmp Snooping Configuration",
    "Igmp Snooping                             :Enabled",
  ]);
  testHelper.ExecRetMatchDutA("show ip igmp snooping querier", [
    "Global Igmp Snooping Querier Configuration",
    "Vlan 1:   IGMP snooping querier status",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip igmp snooping vlan 1 fast-leave",
    "no ip igmp snooping vlan 1 querier",
    "no ip igmp snooping vlan 1",
    "no ip igmp snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
