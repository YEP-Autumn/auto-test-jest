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

test("配置 NVGRE 远端 VTEP 后运行配置包含对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "remote-vtep 30 ip-address 3.3.3.3 type nvgre",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include remote-vtep",
    "remote-vtep 30 ip-address 3.3.3.3 type nvgre",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 30",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
