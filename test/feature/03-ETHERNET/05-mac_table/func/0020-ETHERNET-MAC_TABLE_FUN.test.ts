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

test("黑洞 MAC 与硬件学习计数可配置查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mac-address-table 0022.3344.5566 discard",
    "mac-address-table hardware-learning enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mac-address-table",
    [
      "mac-address-table 0022.3344.5566 discard",
      "mac-address-table hardware-learning enable",
    ],
  );
  testHelper.ExecRetMatchDutA("show mac address-table hardware count", [
    "MAC address count in hardware table:",
    "Dynamic Address Count",
    "Static  Address Count",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mac-address-table 0022.3344.5566 discard",
    "no mac-address-table hardware-learning enable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
