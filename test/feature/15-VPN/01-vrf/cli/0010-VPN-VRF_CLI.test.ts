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

test("创建 VRF 并配置 RD 与 route-target 后 show ip vrf 可查询", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn1",
    "rd 100:1",
    "route-target both 100:1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip vrf", "VRF vpn1");

  testHelper.CleanConfigDutA(["configure terminal", "no ip vrf vpn1", "end"]);

  testHelper.ExecRetMatchDutA("show ip vrf", "VRF vpn1", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
