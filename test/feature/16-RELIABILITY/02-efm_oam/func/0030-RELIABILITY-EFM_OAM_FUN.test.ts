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

test("EFM OAM 支持 min-rate、timeout 与 remote-loopback", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ethernet oam enable",
    "ethernet oam mode active",
    "ethernet oam min-rate 10",
    "ethernet oam timeout 10",
    "ethernet oam remote-loopback supported",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ethernet oam status", [
    "Mode:                                  active",
    "Link timeout:                          10 seconds",
  ]);
  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "ethernet oam min-rate 10",
    "ethernet oam remote-loopback supported",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ethernet oam remote-loopback supported",
    "no ethernet oam timeout",
    "no ethernet oam min-rate",
    "no ethernet oam mode",
    "no ethernet oam enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
