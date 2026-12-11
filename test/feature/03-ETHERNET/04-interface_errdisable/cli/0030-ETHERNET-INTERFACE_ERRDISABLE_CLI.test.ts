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

test("fdb-loop 与 udld 错误检测可使能并恢复关闭", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "errdisable detect reason fdb-loop",
    "errdisable detect reason udld",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable detect", [
    new RegExp("fdb-loop\\s+Enabled"),
    new RegExp("udld\\s+Enabled"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no errdisable detect reason fdb-loop",
    "no errdisable detect reason udld",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show errdisable detect", [
    new RegExp("fdb-loop\\s+Disabled"),
    new RegExp("udld\\s+Disabled"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
