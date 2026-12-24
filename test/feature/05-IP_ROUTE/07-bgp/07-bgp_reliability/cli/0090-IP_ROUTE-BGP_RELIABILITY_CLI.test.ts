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

test("执行 clear ip bgp peer-group 后设备应返回成功并清除对应状态", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("neighbor PG1 peer-group");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    await dut.safeExec("neighbor 10.0.12.2 peer-group PG1");
    await dut.safeExec("end");
    const out = await dut.safeExec("clear ip bgp peer-group PG1");
    return !/% /.test(out);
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
