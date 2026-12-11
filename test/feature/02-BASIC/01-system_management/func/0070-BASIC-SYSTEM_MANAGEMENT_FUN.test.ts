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

test("show boot 显示当前、运行中与下次启动镜像", async () => {
  testHelper.ExecRetMatchDutA("show boot", [
    "The current boot image version is:",
    "The current running image is:",
    "The next time boot image version is:",
    "The next running image is:",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
