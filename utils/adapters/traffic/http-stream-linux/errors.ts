/**
 * http-stream-linux HTTP 错误映射。
 *
 * 新后端用 HTTP status + application/problem+json 表达错误，不再有
 * gRPC Result.code。这里把 axios 错误统一成可读异常，并保留 retryable
 * 与 problem 详情，便于上层决定是否重试或降级。
 */

import axios from "axios";

export interface HttpStreamLinuxProblem {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  code?: string;
  retryable?: boolean;
  [key: string]: unknown;
}

export class HttpStreamLinuxError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly retryable: boolean;
  readonly detail?: string;
  readonly instance?: string;
  readonly problem?: HttpStreamLinuxProblem;

  constructor(
    message: string,
    options: {
      status?: number;
      code?: string;
      retryable?: boolean;
      detail?: string;
      instance?: string;
      problem?: HttpStreamLinuxProblem;
    } = {},
  ) {
    super(message);
    this.name = "HttpStreamLinuxError";
    this.status = options.status ?? 0;
    this.code = options.code;
    this.retryable = options.retryable ?? false;
    this.detail = options.detail;
    this.instance = options.instance;
    this.problem = options.problem;
  }
}

function asProblem(data: unknown): HttpStreamLinuxProblem | undefined {
  let value = data;
  // pcap 下载使用 arraybuffer，错误体在 axios 里通常表现为 Buffer。
  if (Buffer.isBuffer(value)) {
    try {
      value = JSON.parse(value.toString("utf8"));
    } catch {
      return undefined;
    }
  }
  if (!value || typeof value !== "object") {
    return undefined;
  }
  const problem = value as HttpStreamLinuxProblem;
  if (
    problem.title === undefined &&
    problem.detail === undefined &&
    problem.status === undefined &&
    problem.code === undefined
  ) {
    return undefined;
  }
  return problem;
}

/** axios 错误 -> HttpStreamLinuxError；非 axios 错误原样包装 */
export function toHttpStreamLinuxError(
  error: unknown,
  op: string,
): HttpStreamLinuxError {
  if (error instanceof HttpStreamLinuxError) return error;

  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 0;
    const problem = asProblem(error.response?.data);
    const detail =
      problem?.detail ??
      (typeof error.response?.data === "string"
        ? error.response.data
        : undefined) ??
      error.message;
    const retryable = problem?.retryable ?? [429, 502, 504].includes(status);
    const suffix = [
      status ? `status=${status}` : "",
      problem?.code ? `code=${problem.code}` : "",
      detail ? `detail=${detail}` : "",
    ]
      .filter(Boolean)
      .join(" ");
    return new HttpStreamLinuxError(
      `[http-stream-linux] ${op} failed${suffix ? `: ${suffix}` : ""}`,
      {
        status,
        code: problem?.code,
        retryable,
        detail,
        instance: problem?.instance,
        problem,
      },
    );
  }

  if (error instanceof Error) {
    return new HttpStreamLinuxError(
      `[http-stream-linux] ${op} failed: ${error.message}`,
      {
        detail: error.message,
      },
    );
  }

  return new HttpStreamLinuxError(
    `[http-stream-linux] ${op} failed: ${String(error)}`,
  );
}
