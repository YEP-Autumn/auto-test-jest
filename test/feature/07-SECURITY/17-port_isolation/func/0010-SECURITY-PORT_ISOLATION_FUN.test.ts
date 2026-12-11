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

test("端口隔离支持 all 模式与隔离组划分", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "port-isolate mode all",
    `interface ${Port.A}`,
    "port-isolate group 4",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show port-isolate", [
    "Port Isolate Mode  : ALL",
    "Groups ID: 4",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "port-isolate group 4",
  );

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
