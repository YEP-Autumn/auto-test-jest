import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("B", "A"))),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("配置 neighbor fall-over bfd 后设备应建立 BFD 会话并在链路故障时断开邻居", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "exit",
    "router bgp 65001 view test1",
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
    "router bgp 65002 view test1",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "network 203.0.113.1/32",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "exit",
    "router bgp 65001 view test1",
    "neighbor 10.0.12.2 fall-over bfd",
    "end",
  ]);
  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "exit",
    "router bgp 65002 view test1",
    "neighbor 10.0.12.1 fall-over bfd",
    "end",
  ]);
  testHelper.ExecConfigDutA(["clear ip bgp view test1 *"]);
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show bfd session detail",
    "Session State : Up",
    30000,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutB(
    "show ip bgp view test1 neighbors 10.0.12.1",
    new RegExp("BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)"),
    5000,
  );
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001 view test1",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002 view test1",
    "no interface loopback0",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
