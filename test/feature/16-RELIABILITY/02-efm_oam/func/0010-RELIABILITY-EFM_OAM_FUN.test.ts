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

test("接口使能 EFM OAM 并设置主动模式后运行配置与发现信息正确", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ethernet oam enable",
    "ethernet oam mode active",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ethernet oam enable",
    "ethernet oam mode active",
  ]);

  testHelper.ExecRetMatchDutA(
    `show ethernet oam discovery interface ${Port.A}`,
    "Mode:                              active",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet oam mode",
    "no ethernet oam enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
