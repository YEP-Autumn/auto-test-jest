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

test("l2 ping forward enable 可在接口配置并查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "l2 ping forward enable",
    "l2 ping response enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "l2 ping response enable",
  );
  testHelper.ExecRetMatchDutA(
    "show l2ping response",
    new RegExp(`${Port.A}\\s+Enable`),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no l2 ping forward enable",
    "no l2 ping response enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
