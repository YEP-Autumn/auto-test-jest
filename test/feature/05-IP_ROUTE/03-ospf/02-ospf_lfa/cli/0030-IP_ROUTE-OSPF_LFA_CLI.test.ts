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

test("OSPF LFA tie-break node-protecting/downstream/downstream-path 可按 index 10 配置并逐项删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 10"),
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
    "fast-reroute per-prefix tie-break downstream index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 10"),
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

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break downstream-path index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break downstream index 10"),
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

test("OSPF LFA tie-break primary-path/interface-disjoint/broadcast-interface-disjoint/secondary-path 可按 index 10 配置并逐项删除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break primary-path index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break primary-path index 10"),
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

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break interface-disjoint index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break interface-disjoint index 10"),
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

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp(
      "fast-reroute per-prefix tie-break broadcast-interface-disjoint index 10",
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

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix tie-break secondary-path index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break secondary-path index 10"),
  ]);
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

test("OSPF LFA tie-break node-protecting index 1 与 254 写入运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 1",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 1"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "fast-reroute per-prefix tie-break node-protecting index 254",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 254"),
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

test("OSPF LFA tie-break node-protecting index 20 与 255 写入运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 20",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 20"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break node-protecting",
    "fast-reroute per-prefix tie-break node-protecting index 255",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 255"),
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

test("OSPF LFA tie-break node-protecting index 30 为默认值不写入运行配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "no fast-reroute per-prefix tie-break",
    "fast-reroute per-prefix tie-break node-protecting index 30",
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

test("OSPF LFA tie-break 整体删除命令清除全部 tie-break 配置", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "fast-reroute per-prefix enable",
    "fast-reroute per-prefix tie-break node-protecting index 10",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config | include tie-break", [
    new RegExp("fast-reroute per-prefix tie-break node-protecting index 10"),
  ]);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix tie-break",
    "no fast-reroute per-prefix enable",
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
