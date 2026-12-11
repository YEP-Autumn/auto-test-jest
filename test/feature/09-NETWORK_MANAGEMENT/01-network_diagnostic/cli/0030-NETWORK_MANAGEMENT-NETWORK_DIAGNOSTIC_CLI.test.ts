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

test("连续两次 ping 本机地址均成功", async () => {
  for (let i = 0; i < 2; i += 1) {
    testHelper.ExecRetMatchDutA("ping 127.0.0.1", [
      new RegExp("127\\.0\\.0\\.1"),
      new RegExp("(bytes from|ttl|time)"),
    ]);
  }

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
