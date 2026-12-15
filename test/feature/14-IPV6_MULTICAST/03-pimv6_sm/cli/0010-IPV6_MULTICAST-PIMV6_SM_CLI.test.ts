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

test("三层接口使能 PIMv6-SM 并配置 RP 后运行配置包含对应命令", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 multicast-routing",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:1::1/64",
    "ipv6 pim sparse-mode",
    "exit",
    "ipv6 pim rp-address 2001:1::1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ipv6 pim sparse-mode",
    "ipv6 address 2001:1::1/64",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ipv6 pim",
    "ipv6 pim rp-address 2001:1::1",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 pim rp-address 2001:1::1",
    `interface ${Port.A}`,
    "no ipv6 pim sparse-mode",
    "no ipv6 address 2001:1::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
