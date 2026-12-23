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

test("配置 router bgp 后设备应创建 BGP 进程，删除后应无残留", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "router bgp 65001",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config", [
    "router bgp 65001",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no router bgp 65001",
    "end",
  ]);
  testHelper.ExecRetMatchDutA("show running-config", ["router bgp 65001"], true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
