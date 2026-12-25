import { DutHandle, Port, TestHelper } from "@/utils";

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

test("BFD 支持在三层接口配置发送/接收间隔与检测倍数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.10.20.1/24",
    "bfd interval mintx 100 minrx 100 multiplier 3",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(`show running-config interface ${Port.A}`, [
    "no switchport",
    "ip address 10.10.20.1/24",
    "bfd interval mintx 100 minrx 100 multiplier 3",
  ]);

  // 设备限制 BFD 参数更新间隔，需等待后再恢复默认值
  testHelper.sleep(3500);
  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no bfd interval",
    "no ip address",
    "switchport",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
