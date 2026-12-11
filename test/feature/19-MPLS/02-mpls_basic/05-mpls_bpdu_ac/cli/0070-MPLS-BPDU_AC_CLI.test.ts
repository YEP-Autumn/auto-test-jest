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

test("测试在trunk接口下 vpls vlan bundling ac和vpls bpdu-forward ac和vpws vlan ac可以同时配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "mpls vpls v2 200",
    "mpls l2-circuit t1 300 192.168.11.10 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 2 bundling",
    "mpls-vpls v2 bpdu-forward",
    "mpls-l2-circuit t1 vlan 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "mpls-vpls v1 vlan 2 bundling",
    "mpls-vpls v2 bpdu-forward",
    "mpls-l2-circuit t1 vlan 100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 2",
    "no mpls-vpls v2 bpdu-forward",
    "no mpls-l2-circuit t1 vlan 100",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "no mpls vpls v2",
    "no mpls l2-circuit t1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
