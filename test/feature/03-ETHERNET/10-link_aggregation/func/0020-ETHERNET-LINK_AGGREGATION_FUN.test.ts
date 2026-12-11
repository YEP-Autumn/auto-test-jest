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

test("LACP 动态聚合支持 active 模式协商与系统 ID 查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "channel-group 1 mode active",
    "exit",
    `interface ${Port.B}`,
    "channel-group 1 mode active",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show channel-group summary", [
    "agg1",
    "LACP",
    new RegExp(`${Port.A}\\([wB]\\).*?${Port.B}\\([wB]\\)`, "s"),
  ]);
  testHelper.ExecRetMatchDutA("show lacp internal", [
    "Channel group 1",
    `${Port.A}`,
    "SA",
  ]);
  testHelper.ExecRetMatchDutA(
    "show lacp sys-id",
    new RegExp("System ID: \\d+,"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no channel-group",
    "exit",
    `interface ${Port.B}`,
    "no channel-group",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
