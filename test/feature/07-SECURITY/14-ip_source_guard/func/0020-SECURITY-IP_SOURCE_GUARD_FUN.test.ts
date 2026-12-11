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

test("IP Source Guard 支持 IPv6 绑定表项", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ip verify source ip-mac",
    "exit",
    `ip source binding mac 0011.2233.4455 vlan 1 ipv6 2001:db8::10 interface ${Port.A}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip source binding", [
    "IP source guard binding table:",
    "0011.2233.4455",
    "2001:db8::10",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip verify source",
    "exit",
    `no ip source binding mac 0011.2233.4455 vlan 1 ipv6 2001:db8::10 interface ${Port.A}`,
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
