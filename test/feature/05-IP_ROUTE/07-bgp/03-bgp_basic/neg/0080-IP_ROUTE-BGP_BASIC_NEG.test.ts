import { DutHandle, TestHelper } from "@/utils";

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

test("删除 peer-group 成员时带组名形式设备应拒绝，不带组名形式设备应成功", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("neighbor PG1 peer-group");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    await dut.safeExec("neighbor 10.0.12.2 peer-group PG1");
    const bad = await dut.safeExec("no neighbor 10.0.12.2 peer-group PG1");
    const ok = await dut.safeExec("no neighbor 10.0.12.2 peer-group");
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /Invalid input/.test(bad) &&
      !/% /.test(ok) &&
      !/neighbor 10\.0\.12\.2 peer-group PG1/.test(cfg)
    );
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
