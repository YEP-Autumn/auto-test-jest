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

test("VLAN 子接口描述与 shutdown 状态可配置和恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "exit",
    `interface ${Port.A}.100`,
    "dot1q termination vid 100",
    "description TC_SUBIF",
    "shutdown",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}.100`, [
    "description TC_SUBIF",
    "shutdown",
  ]);

  testHelper.ExecRetMatchDutA(
    `show interface ${Port.A}.100`,
    "Interface current state: Administratively DOWN",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}.100`,
    "no shutdown",
    "no description",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    `show interface ${Port.A}.100`,
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}.100`,
    "no shutdown",
    "exit",
    `no interface ${Port.A}.100`,
    `interface ${Port.A}`,
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
