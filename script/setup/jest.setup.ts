/**
 * Jest 启动前的统一设置。
 *
 * 配置已迁移到 config/env/*.json，这里不再加载 .env。
 *
 * 1. console 仍指向真实控制台，避免被测试框架替换；
 * 2. 若配置注入了 LOG_FILE（见 config/jest.base.cjs），则把 console 输出
 *    同时追加写入该文件，无需再通过命令行重定向导出日志。
 */
import fs from "fs";
import path from "path";
import { format } from "util";

const realConsole = jest.requireActual<Console>("console");
console.log = realConsole.log;

const logFile = (globalThis as { LOG_FILE?: string }).LOG_FILE;

if (logFile) {
  fs.mkdirSync(path.dirname(logFile), { recursive: true });
  if (!fs.existsSync(logFile)) {
    fs.writeFileSync(
      logFile,
      `# Jest run log\n# Started: ${new Date().toISOString()}\n`,
      "utf8",
    );
  }

  // 日志文件保留纯文本，去掉终端颜色控制符。
  const stripAnsi = (text: string) => text.replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, "");
  const writeLog = (_method: string, args: unknown[]) => {
    try {
      const text = stripAnsi(format(...args));
      fs.appendFileSync(logFile, `${text}\n`, "utf8");
    } catch {
      // 写日志失败不能影响测试执行。
    }
  };

  const methods = ["log", "info", "warn", "error", "debug"] as const;
  for (const method of methods) {
    const original = realConsole[method].bind(realConsole) as (
      ...args: unknown[]
    ) => void;
    console[method] = (...args: unknown[]) => {
      original(...args);
      writeLog(method, args);
    };
  }
}
