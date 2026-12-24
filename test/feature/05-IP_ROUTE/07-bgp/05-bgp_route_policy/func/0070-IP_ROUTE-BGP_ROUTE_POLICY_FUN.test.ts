import { dut, link, Port, TestHelper, topo } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("B", "A"))),
  ).init();
});

afterAll(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

test("配置 neighbor maximum-prefix 超限后设备应断开会话并清除路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "interface loopback0",
    "ip address 203.0.113.1/32",
    "exit",
    "interface loopback1",
    "ip address 198.51.100.1/32",
    "exit",
    "interface loopback2",
    "ip address 203.0.114.1/32",
    "exit",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "network 198.51.100.1/32",
    "network 203.0.114.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.ReadyCheckDutA("show ip bgp", "203.0.114.1/32", 60_000);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor 10.0.12.2 maximum-prefix 2",
    "end",
  ]);
  testHelper.ExecConfigDutA(["clear ip bgp 10.0.12.2"]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    new RegExp("BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)"),
    30_000,
  );
  testHelper.ExecRetMatchDutA("show ip bgp neighbors 10.0.12.2", [
    "maximum limit 2",
  ]);
  testHelper.ExecRetMatchDutA("show ip bgp", "203.0.113.1/32", true);
  testHelper.ExecRetMatchDutA("show ip bgp", "198.51.100.1/32", true);
  testHelper.ExecRetMatchDutA("show ip bgp", "203.0.114.1/32", true);
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "no neighbor 10.0.12.2 maximum-prefix",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no interface loopback0",
    "no interface loopback1",
    "no interface loopback2",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
