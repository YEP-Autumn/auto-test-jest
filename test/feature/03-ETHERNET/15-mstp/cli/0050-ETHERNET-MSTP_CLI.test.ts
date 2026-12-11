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

test("边缘端口与 BPDU Guard 状态在接口查询中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "spanning-tree edgeport bpdu-guard",
    `interface ${Port.A}`,
    "spanning-tree edgeport",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show spanning-tree interface ${Port.A}`, [
    "Edgeport configured - Current edgeport on",
    "Current port bpdu-guard on",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no spanning-tree edgeport",
    "exit",
    "no spanning-tree edgeport bpdu-guard",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
