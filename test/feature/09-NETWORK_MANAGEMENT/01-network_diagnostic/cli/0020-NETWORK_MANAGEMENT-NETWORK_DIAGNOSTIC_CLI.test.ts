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

test("ping 与 traceroute 本机地址可执行并返回统计", async () => {
  testHelper.ExecRetMatchDutA("ping 127.0.0.1", [
    new RegExp("127\\.0\\.0\\.1"),
    new RegExp("(bytes from|ttl|time)"),
  ]);
  testHelper.ExecRetMatchDutA("traceroute 127.0.0.1", [
    "traceroute to 127.0.0.1",
    "localhost",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
