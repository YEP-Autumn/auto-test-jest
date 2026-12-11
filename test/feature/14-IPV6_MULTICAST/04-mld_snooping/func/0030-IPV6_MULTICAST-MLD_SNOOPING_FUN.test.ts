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

test("MLD Snooping 支持 VLAN fast-leave 与 querier", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 mld snooping",
    "ipv6 mld snooping vlan 1",
    "ipv6 mld snooping vlan 1 fast-leave",
    "ipv6 mld snooping vlan 1 querier",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 mld snooping global", [
    "Global Mld Snooping Configuration",
    "Mld Snooping                             :Enabled",
  ]);
  testHelper.ExecRetMatchDutA("show ipv6 mld snooping querier", [
    "Global Mld Snooping Querier Configuration",
    "Vlan 1:   MLD snooping querier status",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 mld snooping vlan 1 fast-leave",
    "no ipv6 mld snooping vlan 1 querier",
    "no ipv6 mld snooping vlan 1",
    "no ipv6 mld snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
