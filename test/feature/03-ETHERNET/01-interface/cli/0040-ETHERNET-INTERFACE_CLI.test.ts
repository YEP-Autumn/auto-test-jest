import { Port, TestHelper } from "@/utils";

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

test("show interface status 显示端口 up/down、双工与速率", async () => {
  testHelper.ExecRetMatchDutA("show interface status", [
    "Port        Status     Duplex  Speed",
    `${Port.A}`,
    new RegExp("up\\s+a-full\\s+a-1000"),
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
