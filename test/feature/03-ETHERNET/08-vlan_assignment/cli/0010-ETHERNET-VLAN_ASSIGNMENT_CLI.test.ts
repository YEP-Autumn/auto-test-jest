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

test("配置 VLAN 分类规则并应用到接口后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "vlan classifier rule 1 ip 10.1.1.1 vlan 100",
    "vlan classifier group 1 add rule 1",
    `interface ${Port.A}`,
    "vlan classifier activate 1 based ip",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vlan classifier", [
    "vlan classifier rule 1 ip 10.1.1.1 vlan 100",
    "vlan classifier group 1 add rule 1",
    "vlan classifier activate 1 based ip",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no vlan classifier activate",
    "exit",
    "no vlan classifier group 1",
    "no vlan classifier rule 1",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
