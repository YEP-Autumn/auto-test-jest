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

test("IP SLA 支持描述信息与条目查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip sla monitor 1",
    "description tc_sla",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip sla monitor", [
    "Entry 1",
    "Description          : tc_sla",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include sla", [
    "ip sla monitor 1",
    "description tc_sla",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip sla monitor 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
