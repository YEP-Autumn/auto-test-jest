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

test("配置端口隔离模式与隔离组后 show port-isolate 可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-isolate mode l2",
    `interface ${Port.A}`,
    "port-isolate group 4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show port-isolate group 4", [
    "Port Isolate Mode  : L2",
    "Groups ID: 4",
    Port.A,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no port-isolate group",
    "exit",
    "no port-isolate mode",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
