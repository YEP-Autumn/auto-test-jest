import { TestHelper } from "@/utils";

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

test("CFM 维护域与服务的 VLAN 绑定关系可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ethernet cfm enable",
    "ethernet cfm domain tc_md level 5",
    "service tc_svc vlan 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ethernet cfm domain tc_md", [
    "Domain Name     : tc_md",
    "Level           : 5",
    "Total Services  : 1",
    "tc_svc",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include cfm", [
    "ethernet cfm enable",
    "ethernet cfm domain tc_md level 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ethernet cfm domain tc_md",
    "no ethernet cfm enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
