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

test("配置 GRE 隧道后 show interface tunnel1 显示 UP 与 GRE 封装", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "interface tunnel1",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 192.168.20.1",
    "tunnel gre key 100",
    "ip address 192.192.168.1/24",
    "exit",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface tunnel1",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA("show interface tunnel1", [
    "Tunnel protocol/transport GRE/IP, Status Valid",
    "Tunnel GRE key enable: 100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
