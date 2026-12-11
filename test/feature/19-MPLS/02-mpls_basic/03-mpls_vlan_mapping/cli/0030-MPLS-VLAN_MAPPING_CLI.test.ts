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

test("raw vlan group 支持多段范围列表", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 15 flex-vlan 100-110,120-130",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 15 flex-vlan 100-110,120-130",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no raw vlan group 15",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
