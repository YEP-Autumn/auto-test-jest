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

test("设备管理支持查询风扇、电源与温度传感器状态", async () => {
  testHelper.ExecRetMatchDutA("show environment", [
    "Fan Module:",
    "Power status:",
    "Sensor status (Degree Centigrade):",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
