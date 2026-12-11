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

test("Route-Map 支持同一名称下 permit 与 deny 多个序列", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "route-map tc2 permit 10",
    "set metric 50",
    "exit",
    "route-map tc2 deny 20",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map tc2", [
    "route-map tc2, permit, sequence 10",
    "metric 50",
    "route-map tc2, deny, sequence 20",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no route-map tc2", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
