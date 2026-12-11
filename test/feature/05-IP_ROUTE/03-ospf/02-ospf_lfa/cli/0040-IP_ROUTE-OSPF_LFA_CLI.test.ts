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

/**
 * OSPF LFA 接口角色命令负向与去配置用例（不依赖拓扑与邻居）：
 *   1. L3 接口配置 `candidate disable` / `protection disable` 并校验 running-config；
 *   2. 两个 `no` 命令删除后，对应配置行从 running-config 消失；
 *   3. L2 接口配置两个 disable 命令时均被拒绝。
 *
 * 设备实际回显：
 *   Switch(config-if)# ip ospf fast-reroute per-prefix candidate disable
 *   % This can't be configured for L2 interface.
 */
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

  // 正向配置两个接口角色命令。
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

  // 去配置两个接口角色命令，显式校验对应配置行消失。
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

  // L2 接口应同时拒绝两个接口角色命令。
  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.B}`);
    const candidate = await dut.safeExec(
      "ip ospf fast-reroute per-prefix candidate disable",
    );
    const protection = await dut.safeExec(
      "ip ospf fast-reroute per-prefix protection disable",
    );
    await dut.safeExec("exit");
    await dut.safeExec("end");

    return (
      candidate.includes("L2 interface") && protection.includes("L2 interface")
    );
  });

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
