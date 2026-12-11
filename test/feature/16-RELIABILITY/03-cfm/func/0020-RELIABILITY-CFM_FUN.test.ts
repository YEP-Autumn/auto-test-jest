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

test("CFM 域服务与 trunk MEP 可配置并查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ethernet cfm enable",
    "ethernet cfm domain md2 level 3",
    "service svc2 vlan 1",
    "exit",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "ethernet cfm mep down mpid 2 domain md2 vlan 1 interval 4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ethernet cfm domain md2", [
    "Domain Name     : md2",
    "Level           : 3",
    "Total Services  : 1",
    "svc2",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "ethernet cfm mep down mpid 2 domain md2 vlan 1 interval 4",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet cfm mep down mpid 2 domain md2 vlan 1",
    "switchport mode access",
    "exit",
    "no ethernet cfm domain md2",
    "no ethernet cfm enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
