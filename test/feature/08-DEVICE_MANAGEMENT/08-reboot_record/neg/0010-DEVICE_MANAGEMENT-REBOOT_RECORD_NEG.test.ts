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

test("重启记录查询非法参数被拒绝", async () => {
  testHelper.ExecRetMatchDutA("show reboot-info bogus", /Invalid input/);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
