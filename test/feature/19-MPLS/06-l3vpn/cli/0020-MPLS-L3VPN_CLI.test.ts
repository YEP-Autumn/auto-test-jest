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

test("BGP 支持 vpnv4 地址族配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65000",
    "address-family vpnv4",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "router bgp 65000",
    "address-family vpnv4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65000",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
