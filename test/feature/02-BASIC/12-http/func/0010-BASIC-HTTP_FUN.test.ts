import { DutHandle, TestHelper } from "@/utils";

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

test("未加载 Web 镜像时设备拒绝加载 HTTP 服务镜像", async () => {
  testHelper.ExecCustomDutA(async (dut: DutHandle) => {
    await dut.safeExec("configure terminal");
    const output = await dut.safeExec("http server load flash:/webImage.bin");
    await dut.safeExec("end");
    return /Not a file error/.test(output);
  });

  testHelper.ExecRetMatchDutA(
    "show services",
    new RegExp("Networking services configuration"),
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
