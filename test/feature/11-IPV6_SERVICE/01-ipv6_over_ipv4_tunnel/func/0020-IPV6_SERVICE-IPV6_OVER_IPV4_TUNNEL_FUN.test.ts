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

test("手动 IPv6 over IPv4 隧道显示 IPv6/IP 封装与目的地址", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "tunnel enable",
    "exit",
    "interface tunnel2",
    "tunnel mode ipv6ip",
    `tunnel source ${Port.A}`,
    "tunnel destination 2.2.2.2",
    "ipv6 address 2002::1/64",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel2",
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ExecRetMatchDutA("show interface tunnel2", [
    "Tunnel protocol/transport IPv6/IP, Status Valid",
    "Tunnel destination 2.2.2.2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel2",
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
