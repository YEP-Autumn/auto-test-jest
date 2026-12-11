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

test("端口镜像支持仅入方向与源 VLAN 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 200",
    "exit",
    "interface vlan200",
    "ip address 10.200.0.1/24",
    "exit",
    `monitor session 1 source interface ${Port.A} rx`,
    `monitor session 1 destination interface ${Port.B}`,
    "monitor session 2 source vlan 200 both",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include monitor session", [
    `monitor session 1 source interface ${Port.A} rx`,
    "monitor session 2 source vlan 200 both",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor session 1",
    "no monitor session 2",
    "no interface vlan200",
    "vlan database",
    "no vlan 200",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
