import { Port, TestHelper } from "@/utils";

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

test("关闭 l2 ping response 后运行配置恢复默认", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "l2 ping response enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "l2 ping response enable",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no l2 ping response enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "l2 ping response enable",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
