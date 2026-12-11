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

test("show flowcontrol 显示收发流控 admin/oper 与暂停计数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "flowcontrol send on",
    "flowcontrol receive on",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show flowcontrol ${Port.A}`, [
    "Receive FlowControl",
    "Send FlowControl",
    "RxPause",
    "TxPause",
    new RegExp(`${Port.A}\\s+on\\s+(on|off)\\s+on\\s+(on|off)`),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "flowcontrol send off",
    "flowcontrol receive off",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
