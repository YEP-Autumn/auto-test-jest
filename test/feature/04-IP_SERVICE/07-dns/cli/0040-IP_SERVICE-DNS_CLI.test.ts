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

test("删除 DNS 服务器后查询结果同步移除", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "dns server 9.9.9.9",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dns server", "9.9.9.9");

  testHelper.ExecConfigDutA([
    "configure terminal",
    "no dns server 9.9.9.9",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show dns server", "9.9.9.9", true);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
