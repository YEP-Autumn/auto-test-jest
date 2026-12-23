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

test.skip("配置本地用户权限与服务类型后可在运行配置中查询并删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "username autotest privilege 2 password Test@123",
    "username autotest service-type telnet",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include username", [
    "username autotest privilege 2",
    "username autotest service-type telnet",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no username autotest",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include username",
    "username autotest",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
