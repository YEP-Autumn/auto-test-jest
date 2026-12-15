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

test("隧道接口显示封装、传输 MTU 与收发计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "tunnel enable",
    "exit",
    "interface tunnel5",
    "tunnel mode ipv6ip",
    `tunnel source ${Port.A}`,
    "tunnel destination 2.2.2.2",
    "ipv6 address 2005::1/64",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel5",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface tunnel5", [
    "Hardware is Tunnel",
    "Encapsulation TUNNEL",
    "Tunnel protocol/transport IPv6/IP, Status Valid",
    "Tunnel transport MTU 1480 bytes",
    "packets input",
    "packets output",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel5",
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
