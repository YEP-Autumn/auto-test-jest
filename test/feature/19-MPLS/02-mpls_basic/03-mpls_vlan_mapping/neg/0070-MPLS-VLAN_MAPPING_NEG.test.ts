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

test("trunk 接口 mpls-vpls vlan 200 已绑定时向已应用 vlan mapping table 添加重叠条目被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 250 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
    "mpls-vpls v1 vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport trunk vlan-translation mapping table vm1",
      "mpls-vpls v1 vlan 200",
    ],
  );

  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan mapping table vm1",
  ]);
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200-210 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan group 1 evc 1",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA("show running-config | include raw-vlan", [
    "raw-vlan 250 evc 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan 200",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan group 1",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 1",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("trunk 接口 mpls-vpls flex-vlan-range-group 3 已绑定时向已应用 vlan mapping table 添加重叠条目被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "raw vlan group 3 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 250 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
    "mpls-vpls v1 flex-vlan-range-group 3",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport trunk vlan-translation mapping table vm1",
      "mpls-vpls v1 flex-vlan-range-group 3",
    ],
  );

  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan mapping table vm1",
  ]);
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200-210 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan group 1 evc 1",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA("show running-config | include raw-vlan", [
    "raw-vlan 250 evc 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan 200",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan group 1",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 1",
    "no raw vlan group 3",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("dot1q-tunnel type flex 接口 mpls-vpls vlan 200 已绑定时向已应用 vlan mapping table 添加重叠条目被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 250 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
    "mpls-vpls v1 vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel vlan mapping table vm1",
      "mpls-vpls v1 vlan 200",
    ],
  );

  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan mapping table vm1",
  ]);
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200-210 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan group 1 evc 1",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA("show running-config | include raw-vlan", [
    "raw-vlan 250 evc 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan 200",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan group 1",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 1",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("dot1q-tunnel type flex 接口 mpls-vpls flex-vlan-range-group 3 已绑定时向已应用 vlan mapping table 添加重叠条目被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "raw vlan group 3 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 250 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
    "mpls-vpls v1 flex-vlan-range-group 3",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel vlan mapping table vm1",
      "mpls-vpls v1 flex-vlan-range-group 3",
    ],
  );

  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan mapping table vm1",
  ]);
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan 200-210 evc 1",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "raw-vlan group 1 evc 1",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA("show running-config | include raw-vlan", [
    "raw-vlan 250 evc 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan 200",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    "raw-vlan group 1",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 1",
    "no raw vlan group 3",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
