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

test("配置 MPLS pipe 模型与信任最外层 EXP 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls lsp-model pipe exp 5",
    "mpls trust topmost-exp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include mpls", [
    "mpls lsp-model pipe exp 5",
    "mpls trust topmost-exp",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mpls trust topmost-exp",
    "no mpls lsp-model",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
