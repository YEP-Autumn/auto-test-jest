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

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    // 设备限制 BFD 参数更新间隔，需等待后再恢复默认值
    await new Promise((resolve) => setTimeout(resolve, 3500));
    await dut.safeExec("no bfd interval");
    await dut.safeExec("no ip address");
    await dut.safeExec("switchport");
    await dut.safeExec("end");
    return true;
  }, true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
