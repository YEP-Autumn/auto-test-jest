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

test("IPv6 over IPv4 隧道支持静态 IPv6 路由下一跳", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "tunnel enable",
    "exit",
    "interface tunnel3",
    "tunnel mode ipv6ip",
    `tunnel source ${Port.A}`,
    "tunnel destination 2.2.2.2",
    "ipv6 address 2003::1/64",
    "exit",
    "ipv6 route 2003:2::/64 tunnel3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 route 2003:2::/64", [
    "Routing entry for 2003:2::/64",
    'Known via "static", distance 1',
    "directly connected, tunnel3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 route 2003:2::/64 tunnel3",
    "no interface tunnel3",
    `interface ${Port.A}`,
    "tunnel disable",
    "no ip address",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
