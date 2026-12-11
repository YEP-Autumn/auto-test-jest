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

test("show interface 显示收发报文、错包与丢弃计数", async () => {
  testHelper.ExecRetMatchDutA(`show interface ${Port.A}`, [
    "packets input",
    "Received",
    "input errors",
    "packets output",
    "output errors",
    "output discard",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
