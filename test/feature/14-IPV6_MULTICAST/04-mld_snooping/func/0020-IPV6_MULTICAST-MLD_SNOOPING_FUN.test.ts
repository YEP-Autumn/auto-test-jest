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

test("MLD Snooping 支持查询参数与静态组配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 mld snooping",
    "ipv6 mld snooping vlan 1",
    "ipv6 mld snooping query-interval 100",
    "ipv6 mld snooping query-max-response-time 5",
    `ipv6 mld snooping vlan 1 static-group ff0e::1234 interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include mld snooping", [
    "ipv6 mld snooping query-max-response-time 5",
    "ipv6 mld snooping query-interval 100",
    `ipv6 mld snooping vlan 1 static-group ff0e::1234 interface ${Port.B}`,
  ]);
  testHelper.ExecRetMatchDutA("show ipv6 mld snooping groups", [
    "ff0e::1234",
    Port.B,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no ipv6 mld snooping vlan 1 static-group ff0e::1234 interface ${Port.B}`,
    "no ipv6 mld snooping query-max-response-time",
    "no ipv6 mld snooping query-interval",
    "no ipv6 mld snooping vlan 1",
    "no ipv6 mld snooping",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
