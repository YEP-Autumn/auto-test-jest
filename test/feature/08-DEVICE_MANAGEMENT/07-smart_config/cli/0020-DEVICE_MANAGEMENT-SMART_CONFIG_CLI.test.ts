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

test("Smart Config 支持 force-deployment 开关并正确回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "smart-config force-deployment",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show smart-config config",
    "force-deployment: on",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no smart-config force-deployment",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show smart-config config",
    "force-deployment: off",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
