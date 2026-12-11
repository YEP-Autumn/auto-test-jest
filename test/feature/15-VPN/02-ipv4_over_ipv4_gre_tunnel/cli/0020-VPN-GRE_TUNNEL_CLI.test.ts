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

test("GRE 隧道支持 DSCP 与隧道静态路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "interface tunnel6",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 192.168.20.1",
    "tunnel dscp 10",
    "ip address 192.192.168.6/24",
    "exit",
    "ip route 10.200.0.0/24 tunnel6",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel6",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface tunnel6", [
    "Tunnel protocol/transport GRE/IP, Status Valid",
    "Tunnel DSCP 10",
  ]);
  testHelper.ExecRetMatchDutA("show ip route 10.200.0.0/24", [
    "Routing entry for 10.200.0.0/24",
    "directly connected, tunnel6",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route 10.200.0.0/24 tunnel6",
    "no interface tunnel6",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
