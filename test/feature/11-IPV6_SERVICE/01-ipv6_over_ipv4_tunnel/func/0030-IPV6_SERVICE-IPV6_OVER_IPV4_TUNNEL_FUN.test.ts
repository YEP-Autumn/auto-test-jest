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

test("6to4 IPv6 over IPv4 隧道显示 6to4 封装", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "tunnel enable",
    "exit",
    "interface tunnel3",
    "tunnel mode ipv6ip 6to4",
    `tunnel source ${Port.A}`,
    "ipv6 address 2002::1/64",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel3",
    "Interface current state: UP",
    1000 * 10,
  );
  testHelper.ExecRetMatchDutA(
    "show interface tunnel3",
    "Tunnel protocol/transport IPv6/IP 6to4, Status Valid",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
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
