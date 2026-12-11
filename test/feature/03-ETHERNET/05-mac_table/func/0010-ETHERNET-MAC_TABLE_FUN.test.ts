import { Port, TestHelper } from "@/utils";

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

test("静态 forward MAC 表项可按地址与端口查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `mac-address-table 0011.2233.4455 forward ${Port.A} vlan 1`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mac address-table", [
    "0011.2233.4455",
    "static",
    `${Port.A}`,
  ]);
  testHelper.ExecRetMatchDutA("show mac address-table count", [
    "Static  Address Count  :    1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `no mac-address-table 0011.2233.4455 forward ${Port.A} vlan 1`,
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
