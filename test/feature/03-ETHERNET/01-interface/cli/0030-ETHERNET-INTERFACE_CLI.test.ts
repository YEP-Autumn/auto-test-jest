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

test("端口描述在 show interface 与 show interface status 中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "description uplink-test",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    `show interface ${Port.A}`,
    "Description: uplink-test",
  );
  testHelper.ExecRetMatchDutA("show interface status", [
    `${Port.A}`,
    "uplink-test",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no description",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
