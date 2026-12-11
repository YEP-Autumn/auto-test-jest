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

test("ARP Inspection 指定 VLAN 5000 被拒绝", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");

    const out = await dut.safeExec("ip arp inspection vlan 5000");
    await dut.safeExec("end");
    return /Invalid VLAN|Invalid input/.test(out);
  });

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
