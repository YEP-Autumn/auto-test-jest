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

test("Track 支持接口 linkstate 跟踪并显示状态", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `track 12 interface ${Port.A} linkstate`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show track", [
    "Track 12",
    "Type                : Interface Linkstate",
    `Interface           : ${Port.A}`,
    /State\s+:\s+(up|down)/,
  ]);
  testHelper.ExecRetMatchDutA(
    "show running-config | include track",
    `track 12 interface ${Port.A} linkstate`,
  );

  testHelper.CleanConfigDutA(["configure terminal", "no track 12", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
