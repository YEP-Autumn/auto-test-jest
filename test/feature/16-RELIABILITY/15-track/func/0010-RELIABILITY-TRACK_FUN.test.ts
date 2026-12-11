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

test("创建 Track 接口链路状态对象后 show track 显示条目", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `track 1 interface ${Port.A} linkstate`,
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include track",
    `track 1 interface ${Port.A} linkstate`,
  );

  testHelper.ExecRetMatchDutA("show track", [
    "Track 1",
    "Type                : Interface Linkstate",
  ]);

  testHelper.CleanConfigDutA(["configure terminal", "no track 1", "end"]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
