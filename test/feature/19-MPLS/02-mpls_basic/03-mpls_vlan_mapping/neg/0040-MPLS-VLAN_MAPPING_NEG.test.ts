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

test("vlan mapping raw-vlan 10 与 mpls-vpls vlan 10 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 10",
    new RegExp("MPLS AC vlan conflict with vlan translate"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    new RegExp("mpls-vpls"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-vpls v1 vlan 10",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 vlan 10"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 10",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("vlan mapping raw-vlan 范围 10-20 与 mpls-vpls vlan 15 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10-20 evc 1",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 15",
    new RegExp("MPLS AC vlan conflict with vlan translate"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    new RegExp("mpls-vpls"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-vpls v1 vlan 15",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 vlan 15"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 15",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("vlan mapping raw-vlan 10 与 mpls-vpls flex-vlan-range-group 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10 evc 1",
    "exit",
    "raw vlan group 2 flex-vlan 5-15",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 2",
    new RegExp("Vlan range already in use with vlan mapping"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    new RegExp("mpls-vpls"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-vpls v1 flex-vlan-range-group 2",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 flex-vlan-range-group 2"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 2",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 2",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("vlan mapping raw-vlan 范围与 mpls-vpls flex-vlan-range-group 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10-20 evc 1",
    "exit",
    "raw vlan group 2 flex-vlan 5-15",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 2",
    new RegExp("Vlan range already in use with vlan mapping"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    new RegExp("mpls-vpls"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-vpls v1 flex-vlan-range-group 2",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 flex-vlan-range-group 2"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 2",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 2",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("mpls-vpls range ac 已绑定时向 vlan mapping 添加重叠 raw-vlan 被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 30 evc 1",
    "exit",
    "raw vlan group 2 flex-vlan 5-15",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
    "mpls-vpls v1 flex-vlan-range-group 2",
    "end",
    "configure terminal",
    "vlan mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "raw-vlan 10 evc 1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include raw-vlan",
    new RegExp("raw-vlan 10\\b"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 2",
    "no switchport trunk vlan-translation mapping table",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 2",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("vlan mapping raw-vlan 10 与 mpls-l2-circuit vlan 10 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10 evc 1",
    "exit",
    "mpls l2-circuit t1 200 1.1.1.1 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 vlan 10",
    new RegExp("MPLS AC vlan conflict with vlan translate"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    new RegExp("mpls-l2-circuit"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-l2-circuit t1 vlan 10",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    [new RegExp("mpls-l2-circuit t1 vlan 10")],
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 vlan 10",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no mpls l2-circuit t1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("vlan mapping raw-vlan 范围与 mpls-l2-circuit flex-vlan-range-group 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "ethernet evc 1",
    "dot1q mapped-vlan 300",
    "exit",
    "vlan mapping table vm1",
    "raw-vlan 10-20 evc 1",
    "exit",
    "raw vlan group 2 flex-vlan 5-15",
    "mpls l2-circuit t1 200 1.1.1.1 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk vlan-translation",
    "switchport trunk vlan-translation mapping table vm1",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 flex-vlan-range-group 2",
    new RegExp("Vlan range already in use with vlan mapping"),
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    new RegExp("mpls-l2-circuit"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport trunk vlan-translation mapping table",
    "mpls-l2-circuit t1 flex-vlan-range-group 2",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    [new RegExp("mpls-l2-circuit t1 flex-vlan-range-group 2")],
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk vlan-translation mapping table vm1",
    new RegExp("VLAN conflict with mpls ac vlan\\."),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include vlan-translation",
    new RegExp("mapping table vm1"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 flex-vlan-range-group 2",
    "no switchport trunk vlan-translation",
    "switchport mode access",
    "exit",
    "no vlan mapping table vm1",
    "no ethernet evc 1",
    "no raw vlan group 2",
    "no mpls l2-circuit t1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
