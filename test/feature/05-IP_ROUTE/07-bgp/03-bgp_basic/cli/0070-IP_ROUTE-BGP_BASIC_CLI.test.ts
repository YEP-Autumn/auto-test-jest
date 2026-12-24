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

test("配置 neighbor next-hop-self 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "neighbor 10.0.12.2 remote-as 65002",
    "neighbor 10.0.12.2 next-hop-self",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "neighbor 10.0.12.2 next-hop-self",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",

    "no router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["neighbor 10.0.12.2 next-hop-self"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
