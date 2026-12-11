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

test("端口安全最大 MAC 数与静态安全表项可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport port-security",
    "switchport port-security maximum 2",
    "switchport port-security mac-address 0011.2233.4455 vlan 1",
    "switchport port-security mac-address 0011.2233.4466 vlan 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show port-security interface ${Port.A}`, [
    "Port security                    : enabled",
    "Maximum dynamic MAC addresses    : 2",
    "Total MAC addresses              : 2",
    "Static configured MAC addresses  : 2",
  ]);
  testHelper.ExecRetMatchDutA("show port-security address-table", [
    "Secure MAC address table",
    "0011.2233.4455",
    "0011.2233.4466",
    "SecureConfigured",
  ]);
  testHelper.ExecRetMatchDutA(
    `show port-security current mac-num interface ${Port.A}`,
    "Current static MAC addresses  : 2",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport port-security mac-address 0011.2233.4455 vlan 1",
    "no switchport port-security mac-address 0011.2233.4466 vlan 1",
    "no switchport port-security maximum",
    "no switchport port-security",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
