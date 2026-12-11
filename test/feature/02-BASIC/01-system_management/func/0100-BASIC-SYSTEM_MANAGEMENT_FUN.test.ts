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

test("show environment 显示风扇、电源与温度状态", async () => {
  testHelper.ExecRetMatchDutA("show environment", [
    "Fan Module:",
    "Power status:",
    "Sensor status (Degree Centigrade):",
    "Temperature",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
