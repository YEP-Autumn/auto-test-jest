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

test("BFD 静态配置与会话表可查询", async () => {
  testHelper.ExecRetMatchDutA("show bfd static configurations", [
    "Name              Type       VRF",
    "LocalDiscr   RemoteDiscr",
    "Status",
  ]);
  testHelper.ExecRetMatchDutA("show bfd session", [
    "Number of Sessions:",
    "LD          RD",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
