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

test("配置 neighbor peer-group (creating a peer-group) 后设备应写入运行配置，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",

    "neighbor PG1 peer-group",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "neighbor PG1 peer-group",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",

    "no router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config",
    ["neighbor PG1 peer-group"],
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
