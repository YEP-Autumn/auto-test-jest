/**
 * Jest 测试环境初始化后的设置。
 *
 * 在每个用例文件开始执行时，把用例相对路径写入过程日志（LOG_FILE），
 * 便于在日志中区分不同用例的输出；该标记只写入日志文件，不影响终端输出。
 */
import fs from "fs";
import path from "path";

const logFile = (globalThis as { LOG_FILE?: string }).LOG_FILE;

if (logFile) {
  beforeAll(() => {
    const testPath = expect.getState().testPath;
    if (!testPath) return;

    const relativePath = path
      .relative(process.cwd(), testPath)
      .split(path.sep)
      .join("/");
    try {
      fs.appendFileSync(
        logFile,
        `\n===== start: ${relativePath} =====\n`,
        "utf8",
      );
    } catch {
      // 写日志失败不能影响测试执行。
    }
  });
}
