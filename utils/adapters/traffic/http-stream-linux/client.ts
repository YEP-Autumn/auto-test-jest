/**
 * http-stream-linux HTTP/JSON 客户端。
 *
 * 只负责 transport：baseURL、鉴权头、problem+json 错误、超时、幂等 key、
 * 有限重试和分页。端口/模板/Stream/Run/Capture 的语义由上层 manager 负责。
 */

import axios, { AxiosInstance, Method } from "axios";
import type { HttpStreamLinuxSettings } from "./settings";
import { toHttpStreamLinuxError, HttpStreamLinuxError } from "./errors";
import type { HttpStreamLinuxPage } from "./types";

export interface HttpStreamLinuxRequestOptions {
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  headers?: Record<string, string>;
  timeoutMs?: number;
  responseType?: "json" | "arraybuffer" | "text";
  /** 所有 POST 可选；同一 key + 同一 body 24h 内复用第一次成功响应 */
  idempotencyKey?: string;
  /** 是否允许对 429/502/504 重试；默认 GET 和带幂等 key 的请求会重试 */
  retry?: boolean;
}

const RETRY_MAX = 3;
const RETRY_BASE_MS = 250;

export class HttpStreamLinuxClient {
  private readonly api: AxiosInstance;

  constructor(private readonly settings: HttpStreamLinuxSettings) {
    const baseURL = settings.baseUrl.replace(/\/+$/, "");
    this.api = axios.create({
      baseURL,
      timeout: settings.timeoutMs,
      validateStatus: (status) => status >= 200 && status < 300,
    });
    this.api.interceptors.request.use((request) => {
      if (settings.authorization) {
        request.headers.Authorization = settings.authorization;
      }
      return request;
    });
  }

  get baseUrl(): string {
    return this.settings.baseUrl.replace(/\/+$/, "");
  }

  async get<T>(
    path: string,
    options: HttpStreamLinuxRequestOptions = {},
  ): Promise<T> {
    return this.request<T>("GET", path, options);
  }

  async post<T>(
    path: string,
    body?: unknown,
    options: HttpStreamLinuxRequestOptions = {},
  ): Promise<T> {
    return this.request<T>("POST", path, { ...options, body });
  }

  async patch<T>(
    path: string,
    body?: unknown,
    options: HttpStreamLinuxRequestOptions = {},
  ): Promise<T> {
    return this.request<T>("PATCH", path, { ...options, body });
  }

  async delete<T = void>(
    path: string,
    options: HttpStreamLinuxRequestOptions = {},
  ): Promise<T> {
    return this.request<T>("DELETE", path, options);
  }

  /** 下载 pcap 等二进制内容 */
  async download(path: string, timeoutMs = 180_000): Promise<Buffer> {
    const data = await this.request<ArrayBuffer | Buffer>("GET", path, {
      responseType: "arraybuffer",
      timeoutMs,
      retry: true,
    });
    return Buffer.isBuffer(data) ? data : Buffer.from(data);
  }

  /** 自动翻页读取列表 */
  async listAll<T>(
    path: string,
    query: Record<string, string | number | boolean | undefined> = {},
  ): Promise<T[]> {
    const items: T[] = [];
    let cursor: string | undefined;
    for (;;) {
      const page = await this.get<HttpStreamLinuxPage<T>>(path, {
        query: { ...query, limit: 200, cursor },
      });
      if (Array.isArray(page.items)) items.push(...page.items);
      if (!page.nextCursor || page.nextCursor === cursor) break;
      cursor = page.nextCursor;
    }
    return items;
  }

  private async request<T>(
    method: Method,
    path: string,
    options: HttpStreamLinuxRequestOptions = {},
  ): Promise<T> {
    const op = `${method} ${path}`;
    const maxAttempts = this.shouldRetry(method, options) ? RETRY_MAX : 1;
    let lastError: HttpStreamLinuxError | undefined;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        const headers: Record<string, string> = { ...options.headers };
        if (options.idempotencyKey) {
          headers["Idempotency-Key"] = options.idempotencyKey;
        }
        const response = await this.api.request<T>({
          method,
          url: path,
          params: options.query,
          data: options.body,
          headers,
          responseType: options.responseType ?? "json",
          timeout: options.timeoutMs ?? this.settings.timeoutMs,
        });
        return response.data;
      } catch (error) {
        lastError = toHttpStreamLinuxError(error, op);
        const canRetry =
          attempt + 1 < maxAttempts && lastError.retryable === true;
        if (!canRetry) break;
        await sleep(RETRY_BASE_MS * 2 ** attempt);
      }
    }

    throw (
      lastError ?? new HttpStreamLinuxError(`[http-stream-linux] ${op} failed`)
    );
  }

  private shouldRetry(
    method: Method,
    options: HttpStreamLinuxRequestOptions,
  ): boolean {
    if (options.retry !== undefined) return options.retry;
    return method === "GET" || options.idempotencyKey !== undefined;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
