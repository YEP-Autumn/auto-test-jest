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

test("创建 VLAN 后 show vlan brief 显示对应 VLAN 条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 100",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show vlan brief",
    new RegExp("^100\\s+VLAN0100\\s+ACTIVE", "m"),
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 100",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
