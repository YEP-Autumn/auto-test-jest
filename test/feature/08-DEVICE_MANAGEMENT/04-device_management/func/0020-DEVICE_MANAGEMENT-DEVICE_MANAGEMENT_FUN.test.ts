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

test("设备管理支持配置温度门限并反映到环境查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "temperature 5 70 90",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include temperature",
    "temperature 5 70 90",
  );
  testHelper.ExecRetMatchDutA("show environment", [
    "Sensor status (Degree Centigrade):",
    "70",
    "90",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no temperature", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
