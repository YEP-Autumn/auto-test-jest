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

test("Key Chain 支持 key 0 与 accept/send lifetime", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "key chain kc",
    "key 0",
    "key-string abc",
    "accept-lifetime 00:00:01 1 jan 2026 infinite",
    "send-lifetime 00:00:01 1 jan 2026 infinite",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show key chain kc", [
    "key chain kc:",
    'key 0 -- text "abc"',
    "accept-lifetime <00:00:01 Jan 01 2026> - <infinite>",
    "send-lifetime <00:00:01 Jan 01 2026> - <infinite>",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no key chain kc", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
