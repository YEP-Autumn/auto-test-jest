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

test("网络诊断 ping 本机地址可收到全部应答", async () => {
  testHelper.ExecRetMatchDutA("ping 127.0.0.1", " 0% packet loss");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
