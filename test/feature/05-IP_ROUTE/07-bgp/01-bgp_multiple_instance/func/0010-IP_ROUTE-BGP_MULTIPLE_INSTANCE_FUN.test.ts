import { LinkConstraint, Port, TestHelper } from "@/utils";

jest.setTimeout(1000 * 60 * 10);

let testHelper: TestHelper;

beforeEach(async () => {
  testHelper = await new TestHelper(
    LinkConstraint.two_devices_topo_links_type_1,
  ).init();
});

afterEach(async () => {
  if (testHelper) {
    await testHelper.destroy();
  }
});

type MultiInstanceCase = {
  title: string;
  asA1: number;
  asA2: number;
  asB1: number;
  asB2: number;
  remoteA1: number;
  remoteA2: number;
  remoteB1: number;
  remoteB2: number;
  timeout: number;
};

/**
 * BGP 多实例基础场景矩阵：
 *   不同 AS / 相同 AS / EBGP
 * 三个场景的拓扑、接口与观测面一致，仅 AS 值和邻居 remote-as 不同。
 */
const cases: MultiInstanceCase[] = [
  {
    title: "设备支持创建和删除多个BGP实例",
    asA1: 100,
    asA2: 200,
    asB1: 100,
    asB2: 200,
    remoteA1: 100,
    remoteA2: 200,
    remoteB1: 100,
    remoteB2: 200,
    timeout: 30_000,
  },
  {
    title: "设备支持使用相同的AS号创建多个BGP实例",
    asA1: 200,
    asA2: 200,
    asB1: 200,
    asB2: 200,
    remoteA1: 200,
    remoteA2: 200,
    remoteB1: 200,
    remoteB2: 200,
    timeout: 30_000,
  },
  {
    title: "测试BGP多实例支持建立EBGP",
    asA1: 100,
    asA2: 200,
    asB1: 1000,
    asB2: 2000,
    remoteA1: 100,
    remoteA2: 200,
    remoteB1: 1000,
    remoteB2: 2000,
    timeout: 60_000,
  },
];

test.each(cases)(
  "$title",
  async ({
    asA1,
    asA2,
    asB1,
    asB2,
    remoteA1,
    remoteA2,
    remoteB1,
    remoteB2,
    timeout,
  }) => {
    testHelper.ExecConfigDutA([
      "configure terminal",
      `interface ${Port.A}`,
      "no switchport",
      "ip address 1.1.1.1/24",
      "exit",
      `interface ${Port.C}`,
      "no switchport",
      "ip address 2.2.2.1/24",
      "exit",
      `router bgp ${asA1} view test1`,
      `neighbor 1.1.1.2 remote-as ${remoteB1}`,
      "exit",
      `router bgp ${asA2} view test2`,
      `neighbor 2.2.2.2 remote-as ${remoteB2}`,
      "end",
    ]);

    testHelper.ExecConfigDutB([
      "configure terminal",
      `interface ${Port.A}`,
      "no switchport",
      "ip address 1.1.1.2/24",
      "exit",
      `interface ${Port.C}`,
      "no switchport",
      "ip address 2.2.2.2/24",
      "exit",
      `router bgp ${asB1} view test1`,
      `neighbor 1.1.1.1 remote-as ${remoteA1}`,
      "exit",
      `router bgp ${asB2} view test2`,
      `neighbor 2.2.2.1 remote-as ${remoteA2}`,
      "end",
    ]);

    testHelper.ReadyCheckDutA(
      `show interface ${Port.A}`,
      `Interface current state: UP`,
    );
    testHelper.ReadyCheckDutA(
      `show interface ${Port.C}`,
      `Interface current state: UP`,
    );
    testHelper.ReadyCheckDutB(
      `show interface ${Port.A}`,
      `Interface current state: UP`,
    );
    testHelper.ReadyCheckDutB(
      `show interface ${Port.C}`,
      `Interface current state: UP`,
    );

    testHelper.ExecConfigDutA(["clear bgp view test1 *"]);
    testHelper.ExecConfigDutA(["clear bgp view test2 *"]);

    testHelper.ReadyCheckDutA(
      "show ip bgp view test1 neighbors",
      "BGP state = Established",
      timeout,
    );
    testHelper.ReadyCheckDutA(
      "show ip bgp view test2 neighbors",
      "BGP state = Established",
      timeout,
    );

    testHelper.CleanConfigDutA([
      "configure terminal",
      `interface ${Port.A}`,
      "switchport",
      "exit",
      `interface ${Port.C}`,
      "switchport",
      "exit",
      `no router bgp ${asA1} view test1`,
      `no router bgp ${asA2} view test2`,
      "end",
    ]);

    testHelper.CleanConfigDutB([
      "configure terminal",
      `interface ${Port.A}`,
      "switchport",
      "exit",
      `interface ${Port.C}`,
      "switchport",
      "exit",
      `no router bgp ${asB1} view test1`,
      `no router bgp ${asB2} view test2`,
      "end",
    ]);

    testHelper.ExecRetMatchDutA(
      "show running-config",
      [`router bgp ${asA1} view test1`],
      true,
    );
    testHelper.ExecRetMatchDutA(
      "show running-config",
      [`router bgp ${asA2} view test2`],
      true,
    );
    testHelper.ExecRetMatchDutB(
      "show running-config",
      [`router bgp ${asB1} view test1`],
      true,
    );
    testHelper.ExecRetMatchDutB(
      "show running-config",
      [`router bgp ${asB2} view test2`],
      true,
    );

    await testHelper.startTest();
    expect(testHelper.result()).toBeTruthy();
  },
);
