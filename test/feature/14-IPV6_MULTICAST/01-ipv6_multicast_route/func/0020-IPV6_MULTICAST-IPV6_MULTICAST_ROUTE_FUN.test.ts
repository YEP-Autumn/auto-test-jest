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

test("clear ipv6 mroute * 可清空组播路由", async () => {
  testHelper.ExecRetMatchDutA(
    "clear ipv6 mroute *",
    new RegExp("Invalid|error", "i"),
    true,
  );

  testHelper.ExecRetMatchDutA("show ipv6 mroute", [
    "IPv6 Multicast Routing Table",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
