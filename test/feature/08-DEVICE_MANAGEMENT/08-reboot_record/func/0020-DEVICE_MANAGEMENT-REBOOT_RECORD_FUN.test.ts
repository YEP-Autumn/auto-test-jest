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

test("重启记录包含重启原因与重启时间字段", async () => {
  testHelper.ExecRetMatchDutA("show reboot-info", [
    "Reboot Type",
    "Reboot Time",
  ]);
  testHelper.ExecRetMatchDutA(
    "show reboot-info",
    new RegExp("\\d{4}-\\d{2}-\\d{2}|Reboot"),
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
