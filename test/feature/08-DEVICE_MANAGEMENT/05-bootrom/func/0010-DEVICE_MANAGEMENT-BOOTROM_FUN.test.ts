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

test("设备支持查询当前与下次启动的 BootRom 镜像信息", async () => {
  testHelper.ExecRetMatchDutA("show boot", [
    "The current boot image version is:",
    "The next time boot image version is:",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
