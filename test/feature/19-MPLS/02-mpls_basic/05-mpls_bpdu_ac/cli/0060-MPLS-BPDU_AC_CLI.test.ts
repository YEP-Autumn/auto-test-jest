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

test("测试vpws 在trunk接口下每个vpws只能配置一个ac", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "mpls-l2-circuit t1 bpdu-forward",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 vlan 2",
    "already bound to VPWS, VPLS or Layer-3 VPN instance",
  );

  testHelper.CleanConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 bpdu-forward",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit t1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
