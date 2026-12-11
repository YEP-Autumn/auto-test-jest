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

test("PIMv6-SM 支持 sparse-mode、静态 RP 与 SPT 阈值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:db8:2::1/64",
    "ipv6 pim sparse-mode",
    "exit",
    "ipv6 pim rp-address 2001:db8::2",
    "ipv6 pim spt-switch-threshold infinity",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include pim", [
    "ipv6 pim sparse-mode",
    "ipv6 pim rp-address 2001:db8::2",
    "ipv6 pim spt-switch-threshold infinity",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 pim spt-switch-threshold infinity",
    "no ipv6 pim rp-address 2001:db8::2",
    `interface ${Port.A}`,
    "no ipv6 pim sparse-mode",
    "no ipv6 address 2001:db8:2::1/64",
    "switchport",
    "exit",
    "no ipv6 multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
