import { dut, DutHandle, link, Port, TestHelper, topo } from "@/utils";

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

test("配置 neighbor remote-as 与本端 AS 不匹配时设备应使会话无法进入 Established 且不学习路由", async () => {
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
    "router bgp 65002",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65003",
    "network 203.0.113.1/32",
    "end",
  ]);

  testHelper.sleep(5000);

  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    const neigh = await dut.safeExec("show ip bgp neighbors 10.0.12.2");
    const bgp = await dut.safeExec("show ip bgp");
    return (
      /BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)/.test(neigh) &&
      !/BGP state = Established/.test(neigh) &&
      /(Notification|Last Reset)/.test(neigh) &&
      !/203\.0\.113\.1\/32/.test(bgp)
    );
  });

  testHelper.ExecConfigDutB([
    "configure terminal",
    "router bgp 65002",
    "no neighbor 10.0.12.1 remote-as 65003",
    "neighbor 10.0.12.1 remote-as 65001",
    "end",
  ]);
  testHelper.ReadyCheckDutA(
    "show ip bgp neighbors 10.0.12.2",
    "BGP state = Established",
    60_000,
  );
  testHelper.ReadyCheckDutA("show ip bgp", "203.0.113.1/32", 60_000);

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
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["router bgp 65001"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
