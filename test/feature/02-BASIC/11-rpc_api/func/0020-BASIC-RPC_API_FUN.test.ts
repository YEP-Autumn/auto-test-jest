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

test("RPC API 状态显示 SSL 与 VRF 字段", async () => {
  testHelper.ExecRetMatchDutA("show services rpc-api", [
    "RPC API service configuration:",
    new RegExp("SSL\\s*:\\s*(enable|disable)"),
    new RegExp("VRF\\s*:\\s*(default|[A-Za-z0-9_-]+)"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
