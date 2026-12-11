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

test("GRE 隧道支持 keepalive 10 5 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 192.168.10.1/24",
    "exit",
    "interface tunnel14",
    "tunnel mode gre",
    `tunnel source ${Port.A}`,
    "tunnel destination 192.168.20.1",
    "keepalive 10 5",
    "ip address 192.192.168.14/24",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show interface tunnel14", [
    "Tunnel GRE keepalive enable, Send period: 10, Retry times: 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface tunnel14",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
