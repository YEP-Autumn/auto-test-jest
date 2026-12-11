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

test("端口安全最大 MAC 数支持边界 0（不限制）", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport port-security",
    "switchport port-security maximum 0",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show port-security maximum mac-num interface ${Port.A}`,
    "Maximum dynamic MAC addresses : 0",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport port-security maximum",
    "no switchport port-security",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
