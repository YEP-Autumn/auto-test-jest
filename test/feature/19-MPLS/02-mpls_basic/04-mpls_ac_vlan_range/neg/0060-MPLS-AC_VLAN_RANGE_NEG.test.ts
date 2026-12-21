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

test("trunk 接口 allowed vlan add 200 与 mpls-vpls vlan 200 bundling 双向互斥校验", async () => {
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
    "mpls-vpls v1 vlan 200 bundling",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 vlan 200 bundling",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 vlan 200 bundling",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    "Can't add port to vlan: the vlan is bound on ac port",
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 201",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    "allowed vlan add 201",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    "allowed vlan add 200",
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

test("trunk 接口 allowed vlan add 200 与 mpls-vpls vlan 200 stacking-vlan 300 双向互斥校验", async () => {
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
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    "Can't add port to vlan: the vlan is bound on ac port",
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 201",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    "allowed vlan add 201",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    "allowed vlan add 200",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200 stacking-vlan 300",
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

test("trunk 接口 allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 1 bundling 双向互斥校验", async () => {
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
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    "Can't add port to vlan: the vlan is bound on ac port",
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    "allowed vlan add 211",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    "allowed vlan add 200",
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

test("trunk 接口 allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 1 stacking-vlan 300 双向互斥校验", async () => {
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
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200",
    "Can't add port to vlan: the vlan is bound on ac port",
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    "allowed vlan add 211",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    "allowed vlan add 200",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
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

test("trunk 接口 allowed vlan 范围 200-210 与 mpls-vpls flex-vlan-range-group 1 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode trunk",
    "switchport trunk allowed vlan add 200-210",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode trunk",
    "mpls-vpls v1 flex-vlan-range-group 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1",
  );
  testHelper.ExecRetMatchDutA(
    "switchport trunk allowed vlan add 200-210",
    "Can't add port to vlan: the vlan is bound on ac port",
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include allowed vlan",
    "allowed vlan add 200-210",
    true,
  );
  testHelper.ExecConfigDutA([
    "switchport trunk allowed vlan add 211-220",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include allowed vlan", [
    "allowed vlan add 211-220",
  ]);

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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls vlan 200 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 vlan 200",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 vlan 200",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls vlan 200 bundling 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 bundling",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200 bundling",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 vlan 200 bundling",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 vlan 200 bundling",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls vlan 200 stacking-vlan 300 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 vlan 200 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 vlan 200 stacking-vlan 300",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 vlan 200 stacking-vlan 300",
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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 1 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 flex-vlan-range-group 1",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 1 bundling 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1 bundling",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 flex-vlan-range-group 1 bundling",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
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

test("dot1q-tunnel type flex 接口 allowed vlan add 200 与 mpls-vpls flex-vlan-range-group 1 stacking-vlan 300 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200",
    "VLAN 200 is bound to MPLS AC",
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211",
      "mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
    ],
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-vpls v1 flex-vlan-range-group 1 stacking-vlan 300",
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

test("dot1q-tunnel type flex 接口 allowed vlan 范围 200-210 与 mpls-vpls flex-vlan-range-group 1 双向互斥校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 2-500",
    "exit",
    "raw vlan group 1 flex-vlan 200-210",
    "mpls vpls v1 100",
    `interface ${Port.A}`,
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "switchport dot1q-tunnel allowed vlan add 200-210",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-vpls v1 flex-vlan-range-group 1",
    "Operation not allowed. The vlan is allowed on this port",
  );
  testHelper.ExecConfigDutA(["end"]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls",
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport mode dot1q-tunnel",
    "switchport dot1q-tunnel type flex",
    "mpls-vpls v1 flex-vlan-range-group 1",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls-vpls",
    "mpls-vpls v1 flex-vlan-range-group 1",
  );
  testHelper.ExecRetMatchDutA(
    "switchport dot1q-tunnel allowed vlan add 200-210",
    "Part of the VLANs add to the port fail",
  );
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "switchport dot1q-tunnel allowed vlan add 200-210",
    true,
  );
  testHelper.ExecConfigDutA([
    "switchport dot1q-tunnel allowed vlan add 211-220",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    [
      "switchport dot1q-tunnel allowed vlan add 211-220",
      "mpls-vpls v1 flex-vlan-range-group 1",
    ],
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
