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

test("MPLS 支持所有三层接口使能标签转发并可恢复", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls enable-all-interfaces",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls",
    "mpls enable-all-interfaces",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "mpls disable-all-interfaces",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls",
    "mpls enable-all-interfaces",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
