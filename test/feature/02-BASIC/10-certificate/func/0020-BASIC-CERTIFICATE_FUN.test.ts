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

test("show license 显示当前生效许可文件与授权特性", async () => {
  testHelper.ExecRetMatchDutA("show license", [
    "Licence current effective file:",
    "Licence next effective file:",
    new RegExp("Features=.*OSPF"),
    new RegExp("Features=.*VPLS"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
