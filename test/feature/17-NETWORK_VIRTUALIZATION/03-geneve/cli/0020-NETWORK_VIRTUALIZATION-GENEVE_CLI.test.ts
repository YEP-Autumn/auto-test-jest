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

test("GENEVE 远端 VTEP 在 show overlay remote-vtep 显示类型", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "remote-vtep 40 ip-address 4.4.4.4 type geneve",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show overlay remote-vtep", [
    "40    GENEVE",
    "4.4.4.4",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 40",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
