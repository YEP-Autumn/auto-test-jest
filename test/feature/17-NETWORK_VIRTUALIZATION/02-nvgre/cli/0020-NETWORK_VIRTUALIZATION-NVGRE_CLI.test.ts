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

test("NVGRE 远端 VTEP 在 show overlay remote-vtep 显示类型", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "overlay",
    "remote-vtep 30 ip-address 3.3.3.3 type nvgre",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show overlay remote-vtep", [
    "30    NvGRE",
    "3.3.3.3",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "overlay",
    "no remote-vtep 30",
    "exit",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
