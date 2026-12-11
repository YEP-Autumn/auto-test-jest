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

test("MLAG 配置模式支持配置 peer-address 并可查询状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mlag configuration",
    "peer-address 10.0.0.2",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mlag", [
    "MLAG configuration:",
    "peer conf                : Yes",
    "reload-delay(mlag)",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mlag",
    "mlag configuration",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mlag configuration",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
