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

test("删除 raw vlan group 后配置同步移除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 8 flex-vlan 70-80",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 8 flex-vlan 70-80",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no raw vlan group 8",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 8",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
