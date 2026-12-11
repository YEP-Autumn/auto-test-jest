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

test("端口镜像支持源端口与目的端口配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `monitor session 1 source interface ${Port.A} both`,
    `monitor session 1 destination interface ${Port.B}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include monitor session", [
    `monitor session 1 source interface ${Port.A} both`,
    `monitor session 1 destination interface ${Port.B}`,
  ]);
  testHelper.ExecRetMatchDutA("show monitor", [
    new RegExp("Session\\s+1"),
    `${Port.A}`,
    `${Port.B}`,
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor session 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
