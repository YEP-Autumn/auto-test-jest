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

test("同一三层接口支持两个 VRRP 虚拟路由器", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    "router vrrp 1",
    "virtual-ip 10.10.10.100",
    `interface ${Port.A}`,
    "enable",
    "exit",
    "router vrrp 2",
    "virtual-ip 10.10.10.101",
    `interface ${Port.A}`,
    "enable",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vrrp", [
    "vrrp session count: 2",
    "VRID <1>",
    "Virtual IP          : 10.10.10.100",
    "VRID <2>",
    "Virtual IP          : 10.10.10.101",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 2",
    "disable",
    "exit",
    "no router vrrp 2",
    "router vrrp 1",
    "disable",
    "exit",
    "no router vrrp 1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
