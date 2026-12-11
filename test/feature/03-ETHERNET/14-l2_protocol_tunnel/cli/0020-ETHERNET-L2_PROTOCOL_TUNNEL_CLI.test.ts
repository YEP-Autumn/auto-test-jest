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

test("接口配置 L2 协议 STP 丢弃动作后 show l2protocol 显示 Discard", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "l2protocol enable",
    `interface ${Port.A}`,
    "l2protocol stp discard",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "l2protocol stp discard",
  );

  testHelper.ExecRetMatchDutA(
    `show l2protocol interface ${Port.A}`,
    new RegExp(`stp\\(u\\)\\s+ffff\\.ffff\\.ffff\\s+Discard`),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no l2protocol stp",
    "exit",
    "no l2protocol enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
