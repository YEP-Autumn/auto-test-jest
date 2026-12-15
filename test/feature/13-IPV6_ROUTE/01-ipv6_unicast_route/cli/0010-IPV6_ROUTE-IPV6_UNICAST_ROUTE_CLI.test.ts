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

test("配置 IPv6 静态路由后运行配置包含对应路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 2001:1::1/64",
    "exit",
    "ipv6 route 2001:2::/64 2001:1::2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ipv6 route",
    "ipv6 route 2001:2::/64 2001:1::2",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipv6 route 2001:2::/64 2001:1::2",
    `interface ${Port.A}`,
    "no ipv6 address 2001:1::1/64",
    "switchport",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
