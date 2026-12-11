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

test("配置 IPv6 地址、ND 定时器与静态邻居后查询结果正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.B}`,
    "no switchport",
    "ipv6 address 3000::1/64",
    "ipv6 nd reachable-time 600",
    "ipv6 nd ns-interval 2000",
    "exit",
    "ipv6 neighbor 3000::2 001a.a011.eca2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ipv6", [
    "ipv6 nd reachable-time 600",
    "ipv6 nd ns-interval 2000",
    "ipv6 address 3000::1/64",
    "ipv6 neighbor 3000::2 001a.a011.eca2",
  ]);

  testHelper.ExecRetMatchDutA("show ipv6 neighbors", [
    "3000::2",
    "001a.a011.eca2",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 neighbor 3000::2",
    `interface ${Port.B}`,
    "no ipv6 address 3000::1/64",
    "no ipv6 nd reachable-time",
    "no ipv6 nd ns-interval",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
