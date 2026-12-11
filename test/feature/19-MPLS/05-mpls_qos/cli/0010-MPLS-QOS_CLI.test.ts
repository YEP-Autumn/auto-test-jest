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

test("MPLS QoS 支持 Pipe 模式与 EXP 值", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls lsp-model pipe exp 5",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls lsp-model",
    "mpls lsp-model pipe exp 5",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mpls lsp-model",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
