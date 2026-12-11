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

test("DHCP Client 支持主机名与 client-id 选项", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "dhcp client hostname tc-client",
    "dhcp client client-id ascii tc-id",
    "ip address dhcp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "ip address dhcp",
    "dhcp client hostname tc-client",
    "dhcp client client-id ascii tc-id",
  ]);
  testHelper.ExecRetMatchDutA("show dhcp client", "DHCP client information");

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no ip address",
    "no dhcp client hostname",
    "no dhcp client client-id",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
