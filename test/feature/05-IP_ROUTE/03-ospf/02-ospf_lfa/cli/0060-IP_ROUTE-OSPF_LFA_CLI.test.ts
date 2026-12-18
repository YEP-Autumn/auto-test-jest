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

test("OSPF LFA tie-break node-protecting 默认 index 30 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 29",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 29"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "fast-reroute per-prefix tie-break node-protecting index 30",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "fast-reroute per-prefix tie-break node-protecting index 31",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 31"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break downstream 默认 index 90 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream index 89",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 89"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream",
    "fast-reroute per-prefix tie-break downstream index 90",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream",
    "fast-reroute per-prefix tie-break downstream index 91",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 91"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break downstream-path 使用 downstream 配置项且默认 index 90 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break downstream-path index 89",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 89"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream-path",
    "fast-reroute per-prefix tie-break downstream-path index 90",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream-path",
    "fast-reroute per-prefix tie-break downstream-path index 91",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 91"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream-path",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break primary-path 默认 index 20 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break primary-path index 19",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break primary-path index 19"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break primary-path",
    "fast-reroute per-prefix tie-break primary-path index 20",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break primary-path",
    "fast-reroute per-prefix tie-break primary-path index 21",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break primary-path index 21"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break primary-path",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break interface-disjoint 默认 index 60 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break interface-disjoint index 59",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break interface-disjoint index 59"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break interface-disjoint",
    "fast-reroute per-prefix tie-break interface-disjoint index 60",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break interface-disjoint",
    "fast-reroute per-prefix tie-break interface-disjoint index 61",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break interface-disjoint index 61"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break interface-disjoint",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break broadcast-interface-disjoint 默认 index 70 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 69",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 69",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break broadcast-interface-disjoint",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 70",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break broadcast-interface-disjoint",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 71",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 71",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break broadcast-interface-disjoint",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break secondary-path 默认 index 255 与修改后 index 写入校验", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break secondary-path index 254",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break secondary-path index 254"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break secondary-path",
    "fast-reroute per-prefix tie-break secondary-path index 255",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break secondary-path",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break downstream 与 downstream-path 共用同一配置项，后配置 index 覆盖前者", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "fast-reroute per-prefix tie-break downstream index 10",
    "fast-reroute per-prefix tie-break downstream-path index 20",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 20"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("fast-reroute per-prefix tie-break downstream index 10"),
    true,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break node-protecting 与 downstream 的 required index 80 可配置并删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "fast-reroute per-prefix tie-break node-protecting required index 80",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break node-protecting required index 80",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break downstream required index 80",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break downstream required index 80",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});

test("OSPF LFA tie-break downstream-path 与 primary-path 的 required index 80 可配置并删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "fast-reroute per-prefix tie-break downstream-path required index 80",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break downstream required index 80",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break downstream-path",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break primary-path required index 80",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break primary-path required index 80",
    ),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break primary-path",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include tie-break",
    new RegExp("tie-break"),
    true,
  );
  testHelper.CleanConfigDutA(["configure terminal", "no router ospf", "exit"]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
