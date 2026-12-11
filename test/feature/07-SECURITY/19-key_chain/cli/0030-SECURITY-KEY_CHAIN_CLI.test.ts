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

test("Key Chain 支持多个 key 及其独立密钥", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "key chain tc_multi",
    "key 1",
    "key-string alpha123",
    "exit",
    "key 2",
    "key-string beta456",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show key chain tc_multi", [
    "key chain tc_multi:",
    'key 1 -- text "alpha123"',
    'key 2 -- text "beta456"',
    "[valid now]",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no key chain tc_multi",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
