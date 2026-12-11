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

test("配置 DHCP Server 地址池后 show dhcp server pool 显示地址范围", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "service dhcp enable",
    "dhcp server",
    "dhcp pool tc_pool",
    "network 5.5.5.0/24",
    "gateway 5.5.5.1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dhcp server pool", [
    "Pool                           : tc_pool",
    "5.5.5.1         - 5.5.5.254",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no dhcp pool tc_pool",
    "no dhcp server",
    "service dhcp disable",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
