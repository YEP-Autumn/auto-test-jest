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

test("traceroute ipv6 本机回环地址显示逐跳路径", async () => {
  testHelper.ExecRetMatchDutA("traceroute ipv6 ::1", [
    "traceroute to ::1 (::1)",
    "1  ::1 (::1)",
    "ms",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
