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

test("PBR 支持 ACL 匹配与下一跳策略应用", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list pbr_acl",
    "permit tcp any any",
    "exit",
    "route-map pbr permit 10",
    "match ip address pbr_acl",
    "set ip next-hop 10.10.10.2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.10.1/24",
    "ip policy route-map pbr",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "no switchport",
    "ip policy route-map pbr",
  ]);
  testHelper.ExecRetMatchDutA("show ip policy route-map", [
    "Route-map",
    "pbr",
    `${Port.A}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ip address",
    "switchport",
    "exit",
    "no route-map pbr",
    "no ip access-list pbr_acl",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
