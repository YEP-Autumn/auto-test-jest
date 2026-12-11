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

test("端口隔离 L2 模式显示默认隔离模式", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-isolate mode l2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show port-isolate", [
    "Port Isolate Mode  : L2",
    "Port Isolate Groups:",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no port-isolate mode",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
