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

test("配置 PBR ACL 与 route-map 并绑定三层接口后可查询策略", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip access-list acl1",
    "10 permit any any any",
    "exit",
    "route-map pbr permit 10",
    "match ip address acl1",
    "set ip next-hop 2.2.2.2",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 1.1.1.1/24",
    "ip policy route-map pbr",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip policy route-map", [
    "Route-map",
    "pbr",
    Port.A,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip policy route-map",
    "no ip address",
    "switchport",
    "exit",
    "no route-map pbr",
    "no ip access-list acl1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
