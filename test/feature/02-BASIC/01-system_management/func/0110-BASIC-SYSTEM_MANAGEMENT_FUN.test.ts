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

test("show processes 显示 CPU 利用率与进程列表", async () => {
  testHelper.ExecRetMatchDutA("show processes", [
    "CPU utilization for five seconds:",
    "one minute:",
    "five minutes:",
    "COMMAND",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
