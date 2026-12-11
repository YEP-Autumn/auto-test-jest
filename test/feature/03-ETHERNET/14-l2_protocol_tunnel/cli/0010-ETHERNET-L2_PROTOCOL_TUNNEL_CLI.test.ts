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

test("使能二层协议隧道后 show l2protocol 显示协议处理状态", async () => {
  testHelper.ExecConfigDutA(["configure terminal", "l2protocol enable", "end"]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include l2protocol",
    "l2protocol enable",
  );

  testHelper.ExecRetMatchDutA("show l2protocol", [
    "PDU Address",
    new RegExp("stp\\(u\\)"),
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no l2protocol enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
