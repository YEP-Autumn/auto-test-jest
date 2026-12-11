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

test("LLDP 支持接口 txrx 使能并显示全局状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "lldp enable",
    `interface ${Port.A}`,
    "lldp enable txrx",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show lldp local config", [
    "LLDP function global enabled : YES",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "lldp disable", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
