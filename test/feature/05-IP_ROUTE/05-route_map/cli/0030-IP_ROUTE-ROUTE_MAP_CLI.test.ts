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

test("Route-Map 支持 match 前缀列表与 set metric 子句", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ip prefix-list tc permit 10.0.0.0/8",
    "route-map tc permit 10",
    "match ip address prefix-list tc",
    "set metric 100",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show route-map tc", [
    "route-map tc, permit, sequence 10",
    "Match clauses:",
    "ip address prefix-list tc",
    "metric 100",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no route-map tc",
    "no ip prefix-list tc",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
