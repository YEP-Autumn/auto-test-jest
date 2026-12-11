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

test("FTP Server 支持配置监听端口并使能后出现在运行配置中", async () => {
  testHelper.ExecConfigDutA([
    "configure terminal",
    "ftp server port 10000",
    "ftp server enable",
    "end",
  ]);

  testHelper.ExecRetMatchDutA("show running-config | include ftp", [
    "ftp server port 10000",
    "ftp server enable",
  ]);

  testHelper.CleanConfigDutA([
    "configure terminal",
    "no ftp server enable",
    "no ftp server port",
    "end",
  ]);

  testHelper.ExecRetMatchDutA(
    "show running-config | include ftp",
    "ftp server enable",
    true,
  );

  await testHelper.startTest();
  expect(testHelper.result()).toBeTruthy();
});
