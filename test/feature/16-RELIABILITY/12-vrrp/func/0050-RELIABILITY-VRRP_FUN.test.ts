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

test("VRRP 支持同一接口多个 VRID 会话并存", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "exit",
    "router vrrp 5",
    "virtual-ip 10.10.10.105",
    `interface ${Port.A}`,
    "enable",
    "exit",
    "router vrrp 6",
    "virtual-ip 10.10.10.106",
    `interface ${Port.A}`,
    "enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show vrrp", [
    "vrrp session count: 2",
    "VRID <5>",
    "Virtual IP          : 10.10.10.105",
    "VRID <6>",
    "Virtual IP          : 10.10.10.106",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "router vrrp 5",
    "disable",
    "exit",
    "router vrrp 6",
    "disable",
    "exit",
    "no router vrrp 5",
    "no router vrrp 6",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
