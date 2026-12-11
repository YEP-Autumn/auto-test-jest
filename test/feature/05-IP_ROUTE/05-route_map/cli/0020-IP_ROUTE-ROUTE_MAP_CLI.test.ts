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

test("Route Map 支持 deny 与 permit 多序列组合", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "route-map tc deny 10",
    "match tag 5",
    "exit",
    "route-map tc permit 20",
    "set metric 100",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map tc", [
    "route-map tc, deny, sequence 10",
    "tag 5",
    "route-map tc, permit, sequence 20",
    "metric 100",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no route-map tc", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
