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

test("clear ip mroute * 可清空组播路由统计", async () => {
  testHelper.ExecRetMatchDutA(
    "clear ip mroute *",
    new RegExp("Invalid|error", "i"),
    true,
  );

  testHelper.ExecRetMatchDutA("show ip mroute count", ["Total 0 routes"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
