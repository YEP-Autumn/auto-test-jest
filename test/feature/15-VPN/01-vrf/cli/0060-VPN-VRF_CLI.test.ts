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

test("VRF import/export route-target 合并显示为 both", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip vrf vpnrt2",
    "rd 500:5",
    "route-target import 500:5",
    "route-target export 500:5",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "ip vrf vpnrt2",
    "route-target both 500:5",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no ip vrf vpnrt2", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
