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

test("执行 clear ip bgp ASN 且 ASN 为 0 或 65536 时设备应拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const out0 = await dut.safeExec("clear ip bgp 0");
    const out1 = await dut.safeExec("clear ip bgp 65536");
    return (
      /% |Invalid|Malformed/.test(out0) && /% |Invalid|Malformed/.test(out1)
    );
  });
  testHelper.CleanConfigDutA(["configure terminal", "end"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
