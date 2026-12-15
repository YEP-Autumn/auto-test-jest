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

test("配置 ISATAP IPv6 over IPv4 隧道后接口显示 IPv6/IP 封装", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "tunnel enable",
    "exit",
    "interface tunnel1",
    "tunnel mode ipv6ip isatap",
    `tunnel source ${Port.A}`,
    "ipv6 address 2001::/64 eui-64",
    "no ipv6 nd ra suppress",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface tunnel1", [
    "Tunnel protocol/transport IPv6/IP ISATAP, Status Valid",
    "Tunnel source 1.1.1.1(eth-0-1)",
  ]);

  testHelper.ExecRetMatchDutA(
    "show ipv6 interface tunnel1",
    "2001::200:5efe:101:101",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel1",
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
