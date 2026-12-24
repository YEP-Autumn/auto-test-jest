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

test("删除 neighbor bfd interval 时带 mintx/minrx/multiplier 参数设备应拒绝，不带参数形式设备应成功", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001 view test1");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    await dut.safeExec(
      "neighbor 10.0.12.2 bfd interval mintx 100 minrx 100 multiplier 3",
    );
    const bad = await dut.safeExec(
      "no neighbor 10.0.12.2 bfd interval mintx 100 minrx 100 multiplier 3",
    );
    const ok = await dut.safeExec("no neighbor 10.0.12.2 bfd interval");
    await dut.safeExec("end");
    return /% |Invalid|Malformed/.test(bad) && !/% /.test(ok);
  });
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001 view test1",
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
