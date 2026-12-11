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

test("删除 MOTD banner 不影响 Login 与 Exec banner", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "banner motd # motd text #",
    "banner login # login text #",
    "banner exec # exec text #",
    "end",
  ]);

  testHelper.ExecConfigDutA(["configure terminal", "no banner motd", "end"]);

  testHelper.ExecRetMatchDutA("show running-config", "motd text", true);
  testHelper.ExecRetMatchDutA("show running-config", [
    "login text",
    "exec text",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no banner login",
    "no banner exec",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
