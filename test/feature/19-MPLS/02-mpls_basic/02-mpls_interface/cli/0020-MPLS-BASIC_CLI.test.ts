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

test("mpls enable-all-interfaces 后 show mpls 显示标签范围", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls enable-all-interfaces",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mpls", [
    "Minimum label configured: 16",
    "Maximum label configured: 1048575",
    "Label-space 0 is using minimum label",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "mpls disable-all-interfaces",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
