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

test("接口角色命令在 L3 接口可配置和删除，在 L2 接口被拒绝", async () => {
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

  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip ospf fast-reroute per-prefix candidate disable",
    "no ip ospf fast-reroute per-prefix protection disable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include fast-reroute", [
    "fast-reroute per-prefix enable",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include fast-reroute",
    "candidate disable",
    true,
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include fast-reroute",
    "protection disable",
    true,
  );

  testHelper.ExecConfigDutA(["configure terminal", `interface ${Port.B}`]);
  testHelper.ExecRetMatchDutA(
    "ip ospf fast-reroute per-prefix candidate disable",
    new RegExp("This can't be configured for L2 interface"),
  );
  testHelper.ExecRetMatchDutA(
    "ip ospf fast-reroute per-prefix protection disable",
    new RegExp("This can't be configured for L2 interface"),
  );
  testHelper.ExecConfigDutA(["exit", "end"]);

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
