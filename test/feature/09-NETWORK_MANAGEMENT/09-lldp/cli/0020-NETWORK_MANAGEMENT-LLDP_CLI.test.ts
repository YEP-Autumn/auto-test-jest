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

test("LLDP 支持全局定时器、holdtime 与 system-name 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "lldp enable",
    "lldp timer msg-tx-interval 20",
    "lldp msg-tx-hold 3",
    "lldp system-name test-sw",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include lldp", [
    "lldp enable",
    "lldp msg-tx-hold 3",
    "lldp timer msg-tx-interval 20",
    "lldp system-name test-sw",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no lldp system-name",
    "no lldp msg-tx-hold",
    "no lldp timer msg-tx-interval",
    "lldp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
