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

test("老化时间为 0 时表项永不老化并可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mac-address-table aging-time 0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show mac address-table aging-time",
    "MAC address table aging time is 0 seconds",
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include mac-address-table",
    "mac-address-table aging-time 0",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mac-address-table aging-time",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
