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

test("show version 显示软件版本、硬件与资产信息", async () => {
  testHelper.ExecRetMatchDutA("show version", [
    "Software",
    new RegExp("Version \\d+\\.\\d+\\.\\d+"),
    "Hardware Type is",
    "SDRAM size",
    "Flash size",
    "System serial number is",
    "Current Web Version is",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
