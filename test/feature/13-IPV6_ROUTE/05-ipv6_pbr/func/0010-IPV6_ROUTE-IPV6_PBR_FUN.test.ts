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

test("配置 IPv6 PBR 后接口策略路由与路由图可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 access-list acl1",
    "10 permit any 3000::1/128 any",
    "exit",
    "route-map rmap permit 10",
    "match ipv6 address acl1",
    "set ipv6 next-hop 3020::2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 3020::1/64",
    "ip policy route-map rmap",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip policy route-map", [
    "Route-map",
    "rmap",
    Port.A,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ipv6 address 3020::1/64",
    "switchport",
    "exit",
    "no route-map rmap",
    "no ipv6 access-list acl1",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
