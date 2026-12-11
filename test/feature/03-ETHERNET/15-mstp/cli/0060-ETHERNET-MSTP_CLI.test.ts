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

test("端口优先级与路径开销配置在接口状态中生效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "spanning-tree port-priority 16",
    "spanning-tree path-cost 100",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show spanning-tree interface ${Port.A}`, [
    /Designated Port Id \d+ - Priority 16/,
    "Configured Path Cost 100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no spanning-tree path-cost",
    "no spanning-tree port-priority",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
