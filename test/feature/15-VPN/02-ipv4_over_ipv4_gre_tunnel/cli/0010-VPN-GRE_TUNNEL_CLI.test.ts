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

test("GRE 隧道支持 GRE key、DSCP 与 keepalive 配置", async () => {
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
    "tunnel dscp 10",
    "keepalive 5 3",
    "ip address 192.192.168.1/24",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config interface tunnel1", [
    "tunnel gre key 100",
    "tunnel dscp 10",
    "keepalive 5 3",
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
