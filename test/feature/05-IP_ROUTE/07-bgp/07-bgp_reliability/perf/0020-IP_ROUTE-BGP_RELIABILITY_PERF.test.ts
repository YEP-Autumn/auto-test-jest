import { dut, link, Port, TestHelper, topo } from "@/utils";

jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(
      link(dut("A", "A"), dut("B", "A")),
      link(dut("A", "C"), dut("D", "C")),
      link(dut("B", "C"), dut("D", "B")),
    ),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});

test("主链路故障后设备应在 500ms 内切换至备份路径", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.1/24",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.14.1/24",
    "exit",
    "router bgp 65001 view test1",
    "bgp router-id 1.1.1.1",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 fall-over bfd",
    "neighbor 10.0.14.2 remote-as 65004",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.2 activate",
    "neighbor 10.0.14.2 activate",
    "exit-address-family",
    "end",
  ]);

  testHelper.ExecConfigDutB([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "bfd interval mintx 3 minrx 3 multiplier 3",
    "exit",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.2/24",
    "exit",
    "interface loopback1",
    "ip address 198.51.100.1/32",
    "exit",
    "router bgp 65002 view test1",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
    "neighbor 10.0.12.1 fall-over bfd",
    "neighbor 10.0.24.1 remote-as 65004",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.1 activate",
    "neighbor 10.0.24.1 activate",
    "network 198.51.100.1/32",
    "exit-address-family",
    "end",
  ]);

  testHelper.ExecConfigDutD([
    "configure terminal",
    `interface ${Port.C}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.14.2/24",
    "exit",
    `interface ${Port.B}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.24.1/24",
    "exit",
    "router bgp 65004 view test1",
    "bgp router-id 4.4.4.4",
    "neighbor 10.0.14.1 remote-as 65001",
    "neighbor 10.0.24.2 remote-as 65002",
    "address-family ipv4 unicast",
    "neighbor 10.0.14.1 activate",
    "neighbor 10.0.24.2 activate",
    "exit-address-family",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.0.12.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 neighbors 10.0.14.2",
    "BGP state = Established",
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 198.51.100.1/32",
    new RegExp("10\\.0\\.12\\.2 from[\\s\\S]*best"),
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show ip bgp view test1 198.51.100.1/32",
    new RegExp("10\\.0\\.14\\.2 from"),
    60000,
  );
  testHelper.ReadyCheckDutA(
    "show bfd session detail",
    "Session State : Up",
    30000,
  );

  testHelper.ExecCustomDutA(async (a) => {
    await a.safeExec("configure terminal");
    await a.safeExec(`interface ${Port.A}`);
    await a.safeExec("shutdown");
    await a.safeExec("end");
    const start = Date.now();
    for (let i = 0; i < 100; i++) {
      const out = await a.safeExec("show ip bgp view test1 198.51.100.1/32");
      if (/10\.0\.14\.2 from[\s\S]*best/.test(out)) {
        const elapsed = Date.now() - start;
        console.log(`BGP backup path switchover: ${elapsed} ms`);
        return elapsed <= 500;
      }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    return false;
  });

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "no ip address",
    "switchport",
    "exit",
    "no router bgp 65001 view test1",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutB([
    "configure terminal",
    "no router bgp 65002 view test1",
    "no interface loopback1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  testHelper.CleanConfigDutD([
    "configure terminal",
    "no router bgp 65004 view test1",
    `interface ${Port.C}`,
    "no ip address",
    "switchport",
    "exit",
    `interface ${Port.B}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
