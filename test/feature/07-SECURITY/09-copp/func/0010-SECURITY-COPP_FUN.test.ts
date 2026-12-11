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

test("COPP 支持控制面 class-map 与 policy-map 限速策略", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "control-plane access-list cp_tc",
    "10 permit exception any",
    "exit",
    "class-map type control-plane cm_cp",
    "match access-group cp_tc",
    "exit",
    "policy-map type control-plane pm_cp",
    "class type control-plane cm_cp",
    "police cir 1000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map", [
    "POLICY-MAP-NAME: pm_cp (control-plane)",
    "CLASS-MAP-NAME: cm_cp",
    "match access-group: cp_tc",
    "policer single-bucket pps color-blind cir 1000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map pm_cp",
    "no class-map cm_cp",
    "no control-plane access-list cp_tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
