import { TestHelper } from "@/utils";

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

test("OSPF 进程支持区域、被动接口与默认路由引入", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router ospf 1",
    "network 10.90.0.0/24 area 0",
    "passive-interface eth-0-2",
    "default-information originate",
    "distance 110",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "router ospf 1",
    "network 10.90.0.0/24 area 0",
    "passive-interface eth-0-2",
    "default-information originate",
  ]);
  testHelper.ExecRetMatchDutA("show ip ospf", [
    'Routing Process "ospf 1"',
    "This router is an ASBR",
    "Number of areas attached to this router: 1",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no router ospf 1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
