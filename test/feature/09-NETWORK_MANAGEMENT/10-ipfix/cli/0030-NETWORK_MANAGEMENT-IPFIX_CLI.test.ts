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

test("IPFIX 缓存资源统计可查询", async () => {
  testHelper.ExecRetMatchDutA("show resource ipfix", [
    "IPFIX",
    "Ingress Ipfix Cache",
    "Egress Ipfix Cache",
  ]);
  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
