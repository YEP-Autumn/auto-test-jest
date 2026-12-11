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

test("ping ipv6 本机回环地址返回统计", async () => {
  testHelper.ExecRetMatchDutA("ping ipv6 ::1", [
    "PING ::1(::1)",
    "bytes from ::1",
    "packets transmitted, 5 received, 0% packet loss",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
