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

test("clear mac address-table dynamic 清空动态表项与计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mac-address-table aging-time 100",
    "end",
  ]);

  testHelper.ExecConfigDutA(["clear mac address-table dynamic"]);

  testHelper.ExecRetMatchDutA("show mac address-table count", [
    "Dynamic Address Count  :    0",
    "Total Mac Addresses    :    0",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mac-address-table aging-time",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
