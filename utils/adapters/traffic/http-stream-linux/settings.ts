/**
 * http-stream-linux 适配器内部参数。
 *
 * 这些值属于后端实现细节，不在配置文件中暴露；需要调整时改这里。
 * 配置里只保留环境相关的 baseUrl / token。
 */

export interface HttpStreamLinuxCaptureSettings {
  readonly maxFrames: number;
  readonly maxBytes: number;
  readonly snaplen: number;
  readonly bufferMode: "stop" | "wrap";
}

export interface HttpStreamLinuxSettings {
  readonly baseUrl: string;
  readonly authorization?: string;
  readonly timeoutMs: number;
  readonly debug: boolean;
  readonly capture: HttpStreamLinuxCaptureSettings;
}

export const HTTP_STREAM_LINUX_DEFAULTS = {
  timeoutMs: 30_000,
  debug: false,
  capture: {
    maxFrames: 65_536,
    maxBytes: 4 * 1024 * 1024,
    snaplen: 16_000,
    bufferMode: "stop",
  },
} as const satisfies Omit<HttpStreamLinuxSettings, "baseUrl" | "authorization">;

export function createHttpStreamLinuxSettings(endpoint: {
  readonly baseUrl: string;
  readonly authorization?: string;
}): HttpStreamLinuxSettings {
  return {
    baseUrl: endpoint.baseUrl,
    authorization: endpoint.authorization,
    timeoutMs: HTTP_STREAM_LINUX_DEFAULTS.timeoutMs,
    debug: HTTP_STREAM_LINUX_DEFAULTS.debug,
    capture: { ...HTTP_STREAM_LINUX_DEFAULTS.capture },
  };
}
