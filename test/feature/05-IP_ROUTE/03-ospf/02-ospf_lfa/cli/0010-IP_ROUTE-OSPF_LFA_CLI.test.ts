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

test("配置 OSPF LFA 全局使能与接口角色后，运行配置正确写入且 L2 接口配置被拒绝", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "ip address 10.0.0.1/24",
    "ip ospf network point-to-point",
    "exit",
    "router ospf",
    "network 10.0.0.0/24 area 0",
    "fast-reroute per-prefix enable",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include fast-reroute", [
    "fast-reroute per-prefix enable",
  ]);
  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    "Area 0.0.0.0",
    new RegExp("Fast-reroute per-prefix\\s*:\\s*enabled"),
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ip ospf fast-reroute per-prefix candidate disable",
    "ip ospf fast-reroute per-prefix protection disable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include fast-reroute", [
    "fast-reroute per-prefix enable",
    "ip ospf fast-reroute per-prefix candidate disable",
    "ip ospf fast-reroute per-prefix protection disable",
  ]);

  testHelper.ExecConfigDutA(["configure terminal", `interface ${Port.B}`]);
  testHelper.ExecRetMatchDutA(
    "ip ospf fast-reroute per-prefix candidate disable",
    new RegExp("This can't be configured for L2 interface"),
  );
  testHelper.ExecConfigDutA(["exit", "end"]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf",
    "no fast-reroute per-prefix enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip ospf fast-reroute per-prefix", [
    "Area 0.0.0.0",
    new RegExp("Fast-reroute per-prefix\\s*:\\s*disabled"),
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include fast-reroute",
    "fast-reroute per-prefix enable",
    true,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router ospf",
    `interface ${Port.A}`,
    "no ip ospf fast-reroute per-prefix candidate disable",
    "no ip ospf fast-reroute per-prefix protection disable",
    "no ip ospf network",
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
