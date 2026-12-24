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

test("执行 show ip bgp route-map 后设备应返回匹配 route-map 的路由回显", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("interface loopback99");
    await dut.safeExec("ip address 203.0.113.1/32");
    await dut.safeExec("exit");
    await dut.safeExec("route-map RM1 permit 10");
    await dut.safeExec("exit");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("network 203.0.113.1/32");
    await dut.safeExec("end");
    const out = await dut.safeExec("show ip bgp route-map RM1");
    return !/% /.test(out) && /203\.0\.113\.1\/32/.test(out);
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no route-map RM1",
    "no interface loopback99",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );
  testHelper.ExecRetMatchDutA("show running-config", ["route-map RM1"], true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
