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

test("设备 copy 命令支持 SCP 客户端协议", async () => {
  testHelper.ExecRetMatchDutA("copy ?", "scp://");

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
