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

test("配置 neighbor interface 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "interface eth-0-1",
    "no switchport",
    "ip address 10.0.12.1/24",
    "exit",
    "end",
  ]);

  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 interface eth-0-1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "neighbor 10.0.12.2 interface eth-0-1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "interface eth-0-1",
    "no ip address",
    "switchport",
    "exit",
    "no router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["neighbor 10.0.12.2 interface eth-0-1"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
