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

test("VRRP 会话 3 支持虚拟地址与优先级 150", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    "router vrrp 3",
    "virtual-ip 10.10.10.103",
    `interface ${Port.A}`,
    "priority 150",
    "enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vrrp", [
    "VRID <3>",
    "Virtual IP          : 10.10.10.103",
    "Conf pri            : 150",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 3",
    "disable",
    "exit",
    "no router vrrp 3",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
