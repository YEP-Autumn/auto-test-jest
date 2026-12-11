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

test("IPFIX recorder 支持描述信息配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix recorder rec3",
    "description test",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix recorder rec3", [
    "Name           : rec3",
    "Description    : test",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipfix recorder rec3",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
