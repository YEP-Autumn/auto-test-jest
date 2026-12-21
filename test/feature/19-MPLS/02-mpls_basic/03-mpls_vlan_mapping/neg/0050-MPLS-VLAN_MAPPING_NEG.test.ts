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

test("trunk 接口 vlan mapping raw-vlan 200 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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

test("trunk 接口 vlan mapping raw-vlan 范围 200-210 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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

test("trunk 接口 vlan mapping raw-vlan 200 300 与 mpls-vpls vlan 各模式 AC 互斥校验", async () => {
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
    "ethernet evc 2",
    "dot1q mapped-vlan 401",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 200 300 evc 2",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 300",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 300 stacking-vlan 200",
    "MPLS AC vlan conflict with vlan translate",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no ethernet evc 2",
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

test("dot1q-tunnel type flex 接口 vlan mapping raw-vlan 200 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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

test("dot1q-tunnel type flex 接口 vlan mapping raw-vlan 范围 200-210 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan 200-210 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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

test("dot1q-tunnel type flex 接口 vlan mapping raw-vlan group 1 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan group 1 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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

test("dot1q-tunnel type flex 接口 vlan mapping raw-vlan-translate 200 与 mpls-vpls 各模式 AC 互斥校验", async () => {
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
    "raw-vlan-translate 200 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel vlan mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "MPLS AC vlan conflict with vlan dot1q-tunnel",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 bundling",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 3 stacking-vlan 300",
    "Vlan range already in use with vlan mapping",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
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
