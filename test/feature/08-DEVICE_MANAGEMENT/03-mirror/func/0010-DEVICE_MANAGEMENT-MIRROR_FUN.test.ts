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

test("配置本地镜像源与目的端口后 show monitor session 显示会话有效", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `monitor session 1 destination interface ${Port.B}`,
    `monitor session 1 source interface ${Port.A} both`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show monitor session 1", [
    "Status             : Valid",
    `Destination Port   : ${Port.B}`,
    new RegExp(`Both\\s+: ${Port.A}`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no monitor session 1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
