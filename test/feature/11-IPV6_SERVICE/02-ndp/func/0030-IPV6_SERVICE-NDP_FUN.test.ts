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

test("show ipv6 interface 显示链路本地、全球地址与 ND 参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:2::1/64",
    "ipv6 nd dad attempts 2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show ipv6 interface ${Port.A}`, [
    "IPv6 is enabled, link-local address is fe80::",
    "Global unicast address(es):",
    "2001:db8:2::1",
    "ND DAD is enabled, number of DAD attempts: 2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ipv6 nd dad attempts",
    "no ipv6 address 2001:db8:2::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
