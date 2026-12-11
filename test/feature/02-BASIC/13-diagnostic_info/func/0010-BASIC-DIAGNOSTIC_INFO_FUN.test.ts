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

test("使能 diagnostic-information discard 后可查询报文丢弃原因", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "diagnostic-information discard enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show diagnostic-information discard", [
    "Diagnostic-Information Discard",
    "Drop-Reason",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no diagnostic-information discard enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show diagnostic-information discard",
    "is not enable",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
