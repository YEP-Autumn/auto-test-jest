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

test("清除 ARP 统计不影响静态表项", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "arp 10.31.10.19 0800.0900.1934",
    "end",
  ]);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("clear ip arp statistics");
    return true;
  }, true);

  testHelper.ExecRetMatchDutA("show ip arp summary", [
    new RegExp("Static:1"),
    "ARP Pkt Received number is: 0",
    "ARP Pkt Send number is: 0",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no arp 10.31.10.19",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
