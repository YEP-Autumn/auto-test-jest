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

test("VLAN 三层接口支持配置地址并通过 access 端口本机可达", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "vlan database",
    "vlan 300",
    "exit",
    `interface ${Port.A}`,
    "switchport mode access",
    "switchport access vlan 300",
    "exit",
    "interface vlan300",
    "ip address 10.99.30.1/24",
    "end",
  ]);

  testHelper.ReadyCheckDutA(
    "show interface vlan300",
    "Interface current state: UP",
    1000 * 10,
  );

  testHelper.ExecRetMatchDutA(
    "show running-config interface vlan300",
    "ip address 10.99.30.1/24",
  );
  testHelper.ExecRetMatchDutA(
    "show interface vlan300",
    "Internet primary address:",
  );
  testHelper.ExecRetMatchDutA("ping 10.99.30.1", " 0% packet loss");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no interface vlan300",
    `interface ${Port.A}`,
    "no switchport access vlan",
    "switchport mode access",
    "exit",
    "vlan database",
    "no vlan 300",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
