import { TestHelper } from "@/utils";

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

test("DHCP Snooping 支持 option82 与统计查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dhcp snooping information option",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include dhcp snooping",
    "dhcp snooping information option",
  );
  testHelper.ExecRetMatchDutA("show dhcp snooping statistics", [
    "DHCP snooping statistics:",
    "DHCP packets",
    "Packets forwarded",
    "Packets dropped",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp snooping information option",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
