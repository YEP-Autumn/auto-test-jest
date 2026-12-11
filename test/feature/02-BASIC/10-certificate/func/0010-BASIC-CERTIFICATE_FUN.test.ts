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

test("设备可查询当前证书信息且包含许可文件列表", async () => {
  testHelper.ExecRetMatchDutA("show license", [
    new RegExp("Licen[cs]e files"),
    new RegExp("Features="),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
