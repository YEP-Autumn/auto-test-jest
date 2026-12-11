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

test("DHCP Server 支持排除地址并正确计算可用地址数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "service dhcp enable",
    "dhcp server",
    "dhcp excluded-address 5.5.5.1 5.5.5.10",
    "dhcp pool tc_pool_ex",
    "network 5.5.5.0/24",
    "gateway 5.5.5.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcp server pool", [
    "Pool                           : tc_pool_ex",
    "Excluded addresses             : 10",
    "5.5.5.11",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp pool tc_pool_ex",
    "no dhcp excluded-address 5.5.5.1 5.5.5.10",
    "no dhcp server",
    "service dhcp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
