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

test("切换 MSTP 模式后 show spanning-tree 显示对应协议并可恢复默认", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "spanning-tree mode mstp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show spanning-tree",
    "Mode - Multiple spanning tree protocol",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "spanning-tree mode rstp",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show spanning-tree",
    "Mode - Rapid spanning tree protocol",
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
