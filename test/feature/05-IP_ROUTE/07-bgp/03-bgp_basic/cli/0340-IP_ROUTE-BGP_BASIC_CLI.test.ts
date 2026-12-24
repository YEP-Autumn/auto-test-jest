import { DutHandle, TestHelper } from "@/utils";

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

test("执行 show ip bgp peer-group 后设备应返回对等体组信息回显", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor PG1 peer-group",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 peer-group PG1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ip bgp peer-group", "BGP peer-group is");

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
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
