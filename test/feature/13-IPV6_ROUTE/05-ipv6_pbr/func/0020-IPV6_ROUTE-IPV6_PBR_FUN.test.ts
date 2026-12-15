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

test("IPv6 PBR 支持 IPv6 ACL 匹配与下一跳策略", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipv6 enable",
    "ipv6 access-list acl_p6",
    "permit any 3000::1/128 any",
    "exit",
    "route-map rmap_p6 permit 10",
    "match ipv6 address acl_p6",
    "set ipv6 next-hop 3020::2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ipv6 address 3020::1/64",
    "ip policy route-map rmap_p6",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map rmap_p6", [
    "route-map rmap_p6, permit, sequence 10",
    "ipv6 address acl_p6",
    "ipv6 next-hop 3020::2",
  ]);
  testHelper.ExecRetMatchDutA("show ip policy route-map", [
    "Route-map",
    "rmap_p6",
    `${Port.A}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ipv6 address 3020::1/64",
    "switchport",
    "exit",
    "no route-map rmap_p6",
    "no ipv6 access-list acl_p6",
    "no ipv6 enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
