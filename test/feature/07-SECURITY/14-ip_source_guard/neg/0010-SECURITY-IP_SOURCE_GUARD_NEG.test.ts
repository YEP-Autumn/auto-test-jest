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

test("IP Source Guard 非法 MAC 与非法 IP 绑定被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const badMac = await dut.safeExec(
      `ip source binding mac bad.mac vlan 1 ip 10.0.0.2 interface ${Port.A}`,
    );
    const badIp = await dut.safeExec(
      `ip source binding mac 0011.2233.4455 vlan 1 ip 300.1.1.1 interface ${Port.A}`,
    );
    await dut.safeExec("end");
    return (
      /Unable to translate MAC address|Invalid MAC address|Invalid input/.test(
        badMac,
      ) && /Invalid input/.test(badIp)
    );
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
