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

test("配置 VRRP 组后 show vrrp 显示虚拟 IP 与接口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    "router vrrp 1",
    "virtual-ip 10.10.10.60",
    `interface ${Port.A}`,
    "preempt-mode true",
    "advertisement-interval 5",
    "enable",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vrrp", [
    "VRID <1>",
    "Virtual IP          : 10.10.10.60",
    `Interface           : ${Port.A}`,
    "Preempt mode        : TRUE",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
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
