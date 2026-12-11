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

test("删除 VRF 后 show ip vrf 不再包含该实例", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpn4",
    "rd 400:4",
    "route-target both 400:4",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip vrf", "VRF vpn4");

  testHelper.ExecConfigDutA(["configure terminal", "no ip vrf vpn4", "end"]);

  testHelper.ExecRetMatchDutA("show ip vrf", "VRF vpn4", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
