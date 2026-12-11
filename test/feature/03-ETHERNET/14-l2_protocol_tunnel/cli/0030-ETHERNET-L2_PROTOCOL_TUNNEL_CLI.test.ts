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

test("L2 协议 STP 支持 peer 动作并在状态中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "l2protocol enable",
    `interface ${Port.A}`,
    "l2protocol stp peer",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show l2protocol interface ${Port.A}`,
    new RegExp(`stp\\(u\\)\\s+ffff\\.ffff\\.ffff\\s+Peer`),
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
