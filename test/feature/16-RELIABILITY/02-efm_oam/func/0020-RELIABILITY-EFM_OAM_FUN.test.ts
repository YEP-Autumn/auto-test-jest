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

test("EFM OAM 支持 active 模式与链路监控", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ethernet oam enable",
    "ethernet oam mode active",
    "ethernet oam link-monitor on",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ethernet oam discovery", [
    `${Port.A}`,
    "Mode:                              active",
    "Link monitor:                      supported(on)",
  ]);
  testHelper.ExecRetMatchDutA("show ethernet oam status", [
    "Mode:                                  active",
    "Status:                              supported(on)",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet oam link-monitor on",
    "no ethernet oam mode",
    "no ethernet oam enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
