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

test("测试vpws 在access接口配置ethernet ac后无法再配置其他类型AC", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "mpls l2-circuit t1 200 192.168.11.10 raw",
    "mpls l2-circuit t2 201 192.168.11.10 raw",
    `interface ${Port.A}`,
    "mpls-l2-circuit t1 ethernet",
  ]);

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t1 bpdu-forward",
    "already bound to VPWS, VPLS or Layer-3 VPN instance",
  );

  testHelper.ExecRetMatchDutA(
    "mpls-l2-circuit t2 bpdu-forward",
    "already bound to VPWS, VPLS or Layer-3 VPN instance",
  );

  testHelper.CleanConfigDutA(["end"]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    `interface ${Port.A}`,
    "no mpls-l2-circuit t1",
    "exit",
    "no mpls l2-circuit t1",
    "no mpls l2-circuit t2",
    "end",
  ]);

  await testHelper.startTest();

  expect(testHelper.result()).toBeTruthy();
});
