import { dut, link, Port, TestHelper, topo } from "@/utils";
jest.setTimeout(1000 * 60 * 10);
let testHelper: TestHelper;
beforeAll(async () => {
  testHelper = await new TestHelper(
    topo(link(dut("A", "A"), dut("C", "A"))),
  ).init();
});
afterAll(async () => {
  if (testHelper) await testHelper.destroy();
});
test("主链路故障后设备应在 1s 内使 BFD 会话 Down 并触发 BGP 邻居退出 Established", async () => {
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
  testHelper.ExecConfigDutC([
    "configure terminal",
    `interface ${Port.A}`,
    "no switchport",
    "no shutdown",
    "ip address 10.0.12.2/24",
    "exit",
    "router bgp 65002 view test1",
    "bgp router-id 2.2.2.2",
    "neighbor 10.0.12.1 remote-as 65001",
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
  testHelper.ExecConfigDutC([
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
  testHelper.ExecCustomDutA(async (dut) => {
    await dut.safeExec("configure terminal");
    await dut.safeExec(`interface ${Port.A}`);
    await dut.safeExec("shutdown");
    await dut.safeExec("end");
    const start = Date.now();
    for (let i = 0; i < 20; i++) {
      const out = await dut.safeExec(
        "show ip bgp view test1 neighbors 10.0.12.2",
      );
      if (/BGP state = (Idle|Active|Connect|OpenSent|OpenConfirm)/.test(out)) {
        const elapsed = Date.now() - start;
        const bfd = await dut.safeExec("show bfd session detail");
        const bfdDown = !/Session State : Up/.test(bfd);
        console.log(`BFD/BGP neighbor down: ${elapsed} ms`);
        return elapsed <= 1000 && bfdDown;
      }
      await new Promise((resolve) => setTimeout(resolve, 20));
    }
    return false;
  });
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no shutdown",
    "end",
  ]);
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
  testHelper.CleanConfigDutC([
    "configure terminal",
    "no router bgp 65002 view test1",
    `interface ${Port.A}`,
    "no ip address",
    "switchport",
    "exit",
    "end",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
