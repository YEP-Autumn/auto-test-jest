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

test("执行 show ip bgp prefix-list 后设备应返回对应查询回显", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("ip prefix-list PL1 seq 5 permit 203.0.113.0/24");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("end");
    const out = await dut.safeExec("show ip bgp prefix-list PL1");
    return !/% /.test(out);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip prefix-list PL1",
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
