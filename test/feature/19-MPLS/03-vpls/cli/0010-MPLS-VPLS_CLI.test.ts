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

test("支持配置 mpls vpls 实例并在 show mpls vpls 中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls vpls v1 100",
    "vpls-peer 1.1.1.1 raw",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show mpls vpls", new RegExp("v1\\s+100\\b"));
  testHelper.ExecRetMatchDutA("show running-config | include vpls", [
    "mpls vpls v1 100",
    "vpls-peer 1.1.1.1 raw",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no mpls vpls v1", "end"]);

  testHelper.ExecRetMatchDutA(
    "show mpls vpls",
    new RegExp("v1\\s+100\\b"),
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
