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

test("配置 CFM 域与服务后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 30",
    "exit",
    "ethernet cfm enable",
    "ethernet cfm mode y1731",
    "ethernet cfm domain cust level 5",
    "service cst vlan 30",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include cfm", [
    "ethernet cfm mode y1731",
    "ethernet cfm enable",
    "ethernet cfm domain cust level 5",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ethernet cfm domain cust",
    "no ethernet cfm mode",
    "no ethernet cfm enable",
    "vlan database",
    "no vlan 30",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
