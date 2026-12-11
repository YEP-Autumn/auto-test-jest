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

test("端口安全支持 restrict 违规动作与静态安全 MAC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport port-security",
    "switchport port-security violation restrict",
    "switchport port-security mac-address 0011.2233.4455 vlan 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport port-security",
    "switchport port-security violation restrict",
    "switchport port-security mac-address 0011.2233.4455 vlan 1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport port-security mac-address 0011.2233.4455 vlan 1",
    "no switchport port-security violation",
    "no switchport port-security",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
