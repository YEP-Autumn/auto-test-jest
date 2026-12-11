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

test("设备支持查询重启记录中的重启类型与时间", async () => {
  testHelper.ExecRetMatchDutA("show reboot-info", [
    "Reboot Type",
    "Reboot Time",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
