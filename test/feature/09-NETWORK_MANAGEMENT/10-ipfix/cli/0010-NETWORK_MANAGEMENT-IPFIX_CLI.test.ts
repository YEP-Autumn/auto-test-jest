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

test("创建 IPFIX recorder/sampler/exporter/monitor 后 show ipfix 可查询对象", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ipfix recorder recorder1",
    "exit",
    "ipfix sampler sampler1",
    "exit",
    "ipfix exporter exporter1",
    "exit",
    "ipfix monitor monitor1",
    "exit",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix recorder recorder1", [
    "IPFIX recorder",
    "recorder1",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix sampler sampler1", [
    "IPFIX sampler",
    "sampler1",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix exporter exporter1", [
    "IPFIX exporter",
    "exporter1",
  ]);

  testHelper.ExecRetMatchDutA("show ipfix monitor monitor1", [
    "IPFIX monitor",
    "monitor1",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ipfix monitor monitor1",
    "no ipfix exporter exporter1",
    "no ipfix sampler sampler1",
    "no ipfix recorder recorder1",
    "end",
  ]);

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
