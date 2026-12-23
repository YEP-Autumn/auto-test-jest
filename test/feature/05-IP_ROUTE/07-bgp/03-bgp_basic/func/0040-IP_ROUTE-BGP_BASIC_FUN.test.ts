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

test("配置 EBGP 多跳与 loopback update-source 后设备应建立邻居并学习路由", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "interface loopback0",
    "ip address 1.1.1.1/32",
    "exit",
    "ip route 2.2.2.2/32 10.0.12.2",
    "router bgp 65001",
    "bgp router-id 1.1.1.1",
    "neighbor 2.2.2.2 remote-as 65002",
    "neighbor 2.2.2.2 ebgp-multihop 2",
    "neighbor 2.2.2.2 update-source loopback0",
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
    "ip address 2.2.2.2/32",
    "exit",
    "interface loopback1",
    "ip address 203.0.113.1/32",
    "exit",
    "ip route 1.1.1.1/32 10.0.12.1",
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 1.1.1.1 remote-as 65001",
    "neighbor 1.1.1.1 ebgp-multihop 2",
    "neighbor 1.1.1.1 update-source loopback0",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 2.2.2.2",
    "BGP state = Established",
    60_000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);
  testHelper.ExecRetMatchDutA("show ip bgp 203.0.113.1/32", [
    "203.0.113.1/32",
    "2.2.2.2",
    "65002",
    "best",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "no ip route 2.2.2.2/32 10.0.12.2",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002",
    "no ip route 1.1.1.1/32 10.0.12.1",
    "no interface loopback0",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
