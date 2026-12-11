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

test("测试在trunk接口下 vpls vlan bundling ac和vpws vlan ac 和 vpws bpdu-forward ac可以同时配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "mpls l2-circuit t1 300 192.168.11.10 raw",
    "mpls l2-circuit t2 301 192.168.11.10 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-vpls v1 vlan 2 bundling",
    "mpls-l2-circuit t1 vlan 100",
    "mpls-l2-circuit t2 bpdu-forward",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "mpls-vpls v1 vlan 2 bundling",
    "mpls-l2-circuit t1 vlan 100",
    "mpls-l2-circuit t2 bpdu-forward",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 2",
    "no mpls-l2-circuit t1 vlan 100",
    "no mpls-l2-circuit t2 bpdu-forward",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "no mpls l2-circuit t1",
    "no mpls l2-circuit t2",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
