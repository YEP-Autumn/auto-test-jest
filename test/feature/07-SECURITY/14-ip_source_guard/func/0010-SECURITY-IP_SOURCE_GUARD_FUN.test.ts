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

test("IP Source Guard 支持静态 IP/MAC/VLAN/接口绑定与校验项", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "ip verify source ip-mac",
    "exit",
    `ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}`,
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip source binding", [
    "IP source guard binding table:",
    "0011.2233.4455",
    "static",
    "10.0.0.2",
  ]);
  testHelper.ExecRetMatchDutA(
    `show running-config interface ${Port.A}`,
    "ip verify source ip-mac",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no ip verify source",
    "exit",
    `no ip source binding mac 0011.2233.4455 vlan 1 ip 10.0.0.2 interface ${Port.A}`,
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
