import { Port, TestHelper } from "@/utils";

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

test("EFM OAM 统计显示信息 PDU 与故障记录", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ethernet oam enable",
    "ethernet oam mode active",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ethernet oam statistics", [
    "Counters:",
    "Information OAMPDU Tx",
    "Event Notification OAMPDU Rx",
    "Link Fault records",
    "Dying Gasp records",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet oam mode",
    "no ethernet oam enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
