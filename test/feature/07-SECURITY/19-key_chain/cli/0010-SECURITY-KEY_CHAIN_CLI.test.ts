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

test("创建 Key Chain 与密钥后 show key chain 显示对应条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "key chain test",
    "key 1",
    "key-string test123",
    "exit",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show key chain", ["test", "key 1"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no key chain test",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
