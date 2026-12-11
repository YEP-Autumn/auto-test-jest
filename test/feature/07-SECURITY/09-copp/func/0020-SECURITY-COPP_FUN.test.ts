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

test("COPP 策略显示 policer CIR 参数", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "control-plane access-list cp3",
    "permit exception any",
    "exit",
    "class-map type control-plane cm3",
    "match access-group cp3",
    "exit",
    "policy-map type control-plane pm3",
    "class type control-plane cm3",
    "police cir 1000",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show policy-map", [
    "POLICY-MAP-NAME: pm3 (control-plane)",
    "CLASS-MAP-NAME: cm3",
    "match access-group: cp3",
    "cir 1000",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no policy-map pm3",
    "no class-map cm3",
    "no control-plane access-list cp3",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
