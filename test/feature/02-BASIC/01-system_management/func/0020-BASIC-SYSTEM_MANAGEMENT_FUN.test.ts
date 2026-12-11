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

test("MOTD banner 支持覆盖配置且旧内容不残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "banner motd # Old banner text #",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", "Old banner text");

  testHelper.ExecConfigDutA([
    "configure terminal",
    "banner motd # New banner text #",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "New banner text",
    "banner motd",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", "Old banner text", true);

  testHelper.CleanConfigDutA(["configure terminal", "no banner motd", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
