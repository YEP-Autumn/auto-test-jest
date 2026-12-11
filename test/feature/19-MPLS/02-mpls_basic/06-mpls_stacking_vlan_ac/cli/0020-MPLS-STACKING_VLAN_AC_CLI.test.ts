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

test("VPWS AC 支持 vlan 与 vlan bundling 配置并在运行配置中回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    "mpls l2-circuit t2 201 192.168.11.10 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-l2-circuit t1 vlan 100",
    "exit",
    `interface ${Port.B}`,
    "switchport mode trunk",
    "mpls-l2-circuit t2 vlan 200 bundling",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "mpls-l2-circuit t1 vlan 100",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.B}`, [
    "switchport mode trunk",
    "mpls-l2-circuit t2 vlan 200 bundling",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 vlan 100",
    "switchport mode access",
    "exit",
    `interface ${Port.B}`,
    "no mpls-l2-circuit t2 vlan 200",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit t1",
    "no mpls l2-circuit t2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
