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

test("使能 LLDP 并配置定时器后本地配置显示使能与定时器参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "lldp enable",
    "lldp timer msg-tx-interval 40",
    "lldp timer tx-delay 3",
    "lldp timer reinit-delay 1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show lldp local config", [
    "LLDP function global enabled : YES",
    "LLDP msgTxInterval : 40s",
    "LLDP reinitDelay   : 1s",
    "LLDP txDelay       : 3s",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no lldp timer msg-tx-interval",
    "no lldp timer tx-delay",
    "no lldp timer reinit-delay",
    "lldp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
