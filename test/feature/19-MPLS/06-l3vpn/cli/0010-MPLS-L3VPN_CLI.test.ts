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

test("L3VPN 支持 VRF RD 与 route-target 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf l3vpn1",
    "rd 100:10",
    "route-target both 100:10",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip vrf", ["VRF l3vpn1, FIB ID"]);
  testHelper.ExecRetMatchDutA("show running-config", [
    "ip vrf l3vpn1",
    "rd 100:10",
    "route-target both 100:10",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no ip vrf l3vpn1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
