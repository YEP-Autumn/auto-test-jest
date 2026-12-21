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

test("trunk 接口 mpls-vpls vlan 200 bundling 已绑定时应用重叠 vlan mapping table 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "mpls-vpls v1 vlan 200 bundling",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 vlan 200 bundling",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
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

test("trunk 接口 mpls-vpls vlan 200 stacking-vlan 300 已绑定时应用重叠 vlan mapping table 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "ethernet evc 1",
    "dot1q mapped-vlan 400",
    "exit",
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200 stacking-vlan 300",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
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

test("trunk 接口 mpls-vpls flex-vlan-range-group 3 bundling 已绑定时应用重叠 vlan mapping table 被拒绝", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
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

test("trunk 接口 mpls-vpls flex-vlan-range-group 3 stacking-vlan 300 已绑定时应用重叠 vlan mapping table 被拒绝", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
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

test("dot1q-tunnel type flex 接口 mpls-vpls vlan 200 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 vlan 200",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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

test("dot1q-tunnel type flex 接口 mpls-vpls vlan 200 bundling 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200 bundling",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 vlan 200 bundling",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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

test("dot1q-tunnel type flex 接口 mpls-vpls vlan 200 stacking-vlan 300 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200 stacking-vlan 300",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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

test("dot1q-tunnel type flex 接口 mpls-vpls flex-vlan-range-group 3 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 3",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 flex-vlan-range-group 3",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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

test("dot1q-tunnel type flex 接口 mpls-vpls flex-vlan-range-group 3 bundling 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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

test("dot1q-tunnel type flex 接口 mpls-vpls flex-vlan-range-group 3 stacking-vlan 300 与各类型 vlan mapping table 互斥校验", async () => {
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
    "vlan mapping table vmsingle",
    "raw-vlan 200 evc 1",
    "exit",
    "vlan mapping table vmrange",
    "raw-vlan 200-210 evc 1",
    "exit",
    "vlan mapping table vmgroup",
    "raw-vlan group 1 evc 1",
    "exit",
    "vlan mapping table vmtranslate",
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
  ]);

  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmsingle",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmrange",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmtranslate",
    "VLAN conflict with mpls ac vlan.",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel vlan mapping table vmgroup",
    "VLAN range conflict with mpls ac vlan.",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "mapping table",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "switchport mode access",
    "exit",
    "no vlan mapping table vmsingle",
    "no vlan mapping table vmrange",
    "no vlan mapping table vmgroup",
    "no vlan mapping table vmtranslate",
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
