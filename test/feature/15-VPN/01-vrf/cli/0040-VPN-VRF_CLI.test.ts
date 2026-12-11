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

test("VRF 内支持配置 IPv4 静态路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn3",
    "rd 300:3",
    "route-target both 300:3",
    "exit",
    "ip route vrf vpn3 10.30.0.0/24 10.20.0.2",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include vrf", [
    "ip vrf vpn3",
    "ip route vrf vpn3 10.30.0.0/24 10.20.0.2",
  ]);
  testHelper.ExecRetMatchDutA("show ip route vrf vpn3", ["Codes: K - kernel"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip route vrf vpn3 10.30.0.0/24 10.20.0.2",
    "no ip vrf vpn3",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
