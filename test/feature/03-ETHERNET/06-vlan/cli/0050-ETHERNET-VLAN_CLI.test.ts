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

test("删除 VLAN 后端口 access 成员配置同步清除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 103",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 103",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport access vlan 103",
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "no vlan 103",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport access vlan 103",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show vlan brief",
    new RegExp("103\\s+VLAN0103"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
