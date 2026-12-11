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

test("VRF 支持绑定三层接口并查询接口列表", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn2",
    "rd 200:1",
    "route-target both 200:1",
    "exit",
    `interface ${Port.A}`,
    "no switchport",
    "ip vrf forwarding vpn2",
    "ip address 10.200.0.1/24",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip vrf interfaces vpn2", [
    Port.A,
    "vpn2",
    "10.200.0.1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip address",
    "no ip vrf forwarding",
    "switchport",
    "exit",
    "no ip vrf vpn2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
