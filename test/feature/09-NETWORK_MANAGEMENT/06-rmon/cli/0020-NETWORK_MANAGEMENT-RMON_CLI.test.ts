import { Port, TestHelper } from "@/utils";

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

test("RMON 支持创建事件并显示事件类型与 community", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "rmon collection stats 2 owner test",
    "exit",
    "rmon event 1 log trap public description tc_event owner test",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show rmon event", [
    "Event Index = 1",
    "Description: tc_event",
    "Event type Log & Trap",
    "Event community name: public",
    "Owner: test",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no rmon event 1",
    `interface ${Port.A}`,
    "no rmon collection stats 2",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
