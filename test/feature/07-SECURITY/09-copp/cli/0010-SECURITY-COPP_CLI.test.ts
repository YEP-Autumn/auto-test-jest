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

test("创建控制面 ACL 后运行配置包含对应规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "control-plane access-list cp1",
    "10 permit exception any",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "control-plane access-list cp1",
    "10 permit exception any",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no control-plane access-list cp1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
