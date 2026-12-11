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

test("重复配置 raw vlan group 范围时后者覆盖前者", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "raw vlan group 11 flex-vlan 100-110",
    "raw vlan group 11 flex-vlan 105-115",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 11 flex-vlan 105-115",
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw",
    "raw vlan group 11 flex-vlan 100-110",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no raw vlan group 11",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
