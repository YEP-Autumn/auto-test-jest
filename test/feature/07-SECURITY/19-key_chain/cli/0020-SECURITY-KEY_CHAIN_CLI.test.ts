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

test("Key Chain 支持 accept-lifetime 与 send-lifetime", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "key chain tc_key",
    "key 1",
    "key-string tc12345",
    "accept-lifetime 0:0:1 1 jan 2026 infinite",
    "send-lifetime 0:0:1 1 jan 2026 infinite",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show key chain", [
    "key chain tc_key:",
    'key 1 -- text "tc12345"',
    "accept-lifetime <00:00:01 Jan 01 2026> - <infinite>",
    "send-lifetime <00:00:01 Jan 01 2026> - <infinite>",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no key chain tc_key",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
