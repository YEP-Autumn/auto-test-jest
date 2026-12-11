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

test("RPC API 状态查询返回服务状态、端口与认证模式", async () => {
  testHelper.ExecRetMatchDutA("show services rpc-api", [
    "RPC API service configuration:",
    new RegExp("Server State\\s*:\\s*(enable|disable)"),
    new RegExp("Port\\s*:\\s*80"),
    new RegExp("Authentication Mode\\s*:\\s*(none|basic)"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
