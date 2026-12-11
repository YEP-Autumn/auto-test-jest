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

test("dot1q-tunnel 端口查询显示隧道模式与全部 VLAN 放行", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel allowed vlan all",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show interface switchport interface ${Port.A}`, [
    new RegExp("Switchport mode\\s*:\\s*dot1q-tunnel"),
    new RegExp("Acceptable frame types\\s*:\\s*all"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
