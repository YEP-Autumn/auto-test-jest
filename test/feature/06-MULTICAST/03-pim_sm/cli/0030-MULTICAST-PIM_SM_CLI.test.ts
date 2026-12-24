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

test("未使能组播路由时 PIM-SM 配置给出告警但仍可保存", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("no ip multicast-routing");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("no switchport");
    await dut.safeExec("ip address 10.91.1.1/24");
    const output = await dut.safeExec("ip pim sparse-mode");
    await dut.safeExec("end");
    return /can't take effect until IP multicast-routing is enabled/.test(
      output,
    );
  });

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "ip pim sparse-mode",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip pim sparse-mode",
    "no ip address",
    "switchport",
    "exit",
    "ip multicast-routing",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
