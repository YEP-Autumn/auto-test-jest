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

test("配置 81 字符的 neighbor description 时设备应拒绝且无残留", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec("router bgp 65001");
    await dut.safeExec("neighbor 10.0.12.2 remote-as 65002");
    const out = await dut.safeExec(
      "neighbor 10.0.12.2 description " + "d".repeat(81),
    );
    const cfg = await dut.safeExec("show running-config");
    await dut.safeExec("end");
    return (
      /no more than 80 characters|Invalid input/.test(out) &&
      !/neighbor 10\.0\.12\.2 description d{81}/.test(cfg)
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
