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

test("测试vpls在access接口相同vpls的ethernet ac 和 bpdu-forward ac可以同时使用", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "mpls-vpls v1 ethernet",
    "mpls-vpls v1 bpdu-forward",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "mpls-vpls v1 ethernet",
    "mpls-vpls v1 bpdu-forward",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1",
    "no mpls-vpls v1 bpdu-forward",
    "exit",
    "no mpls vpls v1",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
