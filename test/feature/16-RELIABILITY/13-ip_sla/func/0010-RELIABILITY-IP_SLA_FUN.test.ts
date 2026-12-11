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

test("创建 IP SLA 监控条目后 show ip sla monitor 显示条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip sla monitor 1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include sla",
    "ip sla monitor 1",
  );
  testHelper.ExecRetMatchDutA("show ip sla monitor", [
    "Entry 1",
    "Admin State",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip sla monitor 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
