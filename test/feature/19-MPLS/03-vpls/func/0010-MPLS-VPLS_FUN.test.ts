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

test("支持配置 mpls l2-circuit 并在 show mpls l2-circuit 中显示", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit pw1 1 100.100.100.1 manual",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show mpls l2-circuit",
    new RegExp("pw1\\s+1\\b"),
  );
  testHelper.ExecRetMatchDutA(
    "show running-config | include mpls l2-circuit",
    "mpls l2-circuit pw1 1 100.100.100.1 manual",
  );

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no mpls l2-circuit pw1",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show mpls l2-circuit",
    new RegExp("pw1\\s+1\\b"),
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
