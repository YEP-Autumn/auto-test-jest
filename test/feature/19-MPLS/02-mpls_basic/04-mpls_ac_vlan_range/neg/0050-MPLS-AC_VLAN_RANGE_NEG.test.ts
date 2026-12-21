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

test("allowed vlan add 200 与 mpls-vpls vlan 200 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    new RegExp("Operation not allowed\\. The vlan is allowed on this port"),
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
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 vlan 200",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 vlan 200"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    new RegExp("Can't add port to vlan: the vlan is bound on ac port"),
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 201",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    new RegExp("allowed vlan add 201"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    new RegExp("allowed vlan add 200"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1",
    new RegExp("Operation not allowed\\. The vlan is allowed on this port"),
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
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include mpls-vpls", [
    new RegExp("mpls-vpls v1 flex-vlan-range-group 1"),
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    new RegExp("Can't add port to vlan: the vlan is bound on ac port"),
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    new RegExp("allowed vlan add 211"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    new RegExp("allowed vlan add 200"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 1",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "no raw vlan group 1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("allowed vlan 范围与 mpls-vpls 单 VLAN 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200-210",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 205",
    new RegExp("Operation not allowed\\. The vlan is allowed on this port"),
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
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 vlan 205",
  ]);
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200-210",
    new RegExp("Can't add port to vlan: the vlan is bound on ac port"),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    new RegExp("allowed vlan add 200-210"),
    true,
  );
  testHelper.ExecConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 205",
    "switchport mode access",
    "exit",
    "no mpls vpls v1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("allowed vlan add 200 与 mpls-l2-circuit vlan 200 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls l2-circuit t1 200 1.1.1.1 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 vlan 200",
    new RegExp("Operation not allowed\\. The vlan is allowed on this port"),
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
    "switchport mode access",
    "switchport mode trunk",
    "mpls-l2-circuit t1 vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    [new RegExp("mpls-l2-circuit t1 vlan 200")],
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    new RegExp("Can't add port to vlan: the vlan is bound on ac port"),
  );
  testHelper.ExecConfigDutA(["switchport trunk allowed vlan add 201", "end"]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    new RegExp("allowed vlan add 201"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    new RegExp("allowed vlan add 200"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 vlan 200",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit t1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("allowed vlan add 200 与 mpls-l2-circuit flex-vlan-range-group 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls l2-circuit t1 200 1.1.1.1 raw",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 flex-vlan-range-group 1",
    new RegExp("Operation not allowed\\. The vlan is allowed on this port"),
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
    "switchport mode access",
    "switchport mode trunk",
    "mpls-l2-circuit t1 flex-vlan-range-group 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-l2-circuit",
    [new RegExp("mpls-l2-circuit t1 flex-vlan-range-group 1")],
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    new RegExp("Can't add port to vlan: the vlan is bound on ac port"),
  );
  testHelper.ExecConfigDutA(["switchport trunk allowed vlan add 211", "end"]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    new RegExp("allowed vlan add 211"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    new RegExp("allowed vlan add 200"),
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1 flex-vlan-range-group 1",
    "switchport mode access",
    "exit",
    "no mpls l2-circuit t1",
    "no raw vlan group 1",
    "vlan database",
    "no vlan 2-500",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
