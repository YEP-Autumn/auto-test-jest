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

test("CFM MEP interval 4 生效并随 trunk 模式保留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ethernet cfm enable",
    "ethernet cfm domain md3 level 4",
    "service svc3 vlan 1",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "ethernet cfm mep up mpid 3 domain md3 vlan 1 interval 4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "switchport mode trunk",
    "ethernet cfm mep up mpid 3 domain md3 vlan 1 interval 4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet cfm mep up mpid 3 domain md3 vlan 1",
    "switchport mode access",
    "exit",
    "no ethernet cfm domain md3",
    "no ethernet cfm enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
