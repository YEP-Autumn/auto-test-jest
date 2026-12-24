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

test("配置 neighbor filter-list 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip as-path access-list ASPATH1 permit ^65002$",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "address-family ipv4 unicast",
    "neighbor 10.0.12.2 activate",
    "exit-address-family",
    "neighbor 10.0.12.2 filter-list ASPATH1 in",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "neighbor 10.0.12.2 filter-list ASPATH1 in",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ip as-path access-list ASPATH1 permit ^65002$",
    "no router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["neighbor 10.0.12.2 filter-list ASPATH1 in"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
