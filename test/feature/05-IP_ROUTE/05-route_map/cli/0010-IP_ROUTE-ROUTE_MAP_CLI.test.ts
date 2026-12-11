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

test("配置 route-map 的 match 与 set 后 show route-map 显示对应规则", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "route-map rm permit 10",
    "match metric 20",
    "set tag 2",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map", [
    "route-map rm, permit, sequence 10",
    "metric 20",
    "tag 2",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no route-map rm", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
