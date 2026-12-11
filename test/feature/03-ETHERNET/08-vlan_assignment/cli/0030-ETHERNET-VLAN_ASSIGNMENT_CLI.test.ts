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

test("基于 MAC 的 VLAN 分类规则可创建并应用到端口", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "vlan classifier rule 3 mac 0011.2233.4455 vlan 100",
    "vlan classifier group 2 add rule 3",
    `interface ${Port.A}`,
    "vlan classifier activate 2 based mac",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show vlan classifier rule 3",
    "vlan classifier rule 3 mac 0011.2233.4455 vlan 100",
  );
  testHelper.ExecRetMatchDutA("show running-config | include vlan classifier", [
    "vlan classifier rule 3 mac 0011.2233.4455 vlan 100",
    "vlan classifier group 2 add rule 3",
    "vlan classifier activate 2 based mac",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no vlan classifier activate",
    "exit",
    "no vlan classifier group 2",
    "no vlan classifier rule 3",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
