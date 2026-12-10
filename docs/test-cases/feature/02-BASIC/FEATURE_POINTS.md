# 02-BASIC 功能点与用例覆盖

- 适用模块：`02-BASIC` 基础配置
- 参考：`docs/references/XXX_UG_md/02_基础配置指导.md`、`docs/references/XXX_commands_md/ch2_基础配置命令.md`
- 说明：认证/登录相关功能按环境要求跳过；需要外部服务器、Web 镜像、Console 恢复的条目标记 `Blocked`。

## 1. 2.1 系统管理（Banner）

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 配置 MOTD banner | `0010-BASIC-SYSTEM_MANAGEMENT.test.ts` | 覆盖 |
| 2 | 配置 Login banner | `0010-BASIC-SYSTEM_MANAGEMENT.test.ts` | 覆盖 |
| 3 | 配置 Exec banner | `0010-BASIC-SYSTEM_MANAGEMENT.test.ts` | 覆盖 |
| 4 | 覆盖已有 banner，旧内容不残留 | `0020-BASIC-SYSTEM_MANAGEMENT.test.ts` | 覆盖 |
| 5 | 独立删除 MOTD，不影响 Login/Exec | `0030-BASIC-SYSTEM_MANAGEMENT.test.ts` | 覆盖 |
| 6 | 多行 banner 与特殊终止符 | `0040-BASIC-SYSTEM_MANAGEMENT.test.ts` | Blocked（需要交互式多行输入） |

## 2. 2.2 用户管理

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 创建本地用户与密码 | `0010-BASIC-USER_MANAGEMENT.test.ts` | Blocked（认证登录） |
| 2 | 配置用户权限等级 1-4 | `0010-BASIC-USER_MANAGEMENT.test.ts` | Blocked（认证登录） |
| 3 | `line vty` 使用 `login local` | — | Blocked（认证登录） |
| 4 | `line vty` 使用 line password | — | Blocked（认证登录） |

## 3. 2.3 FTP 客户端

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | `copy` 命令支持 `ftp://` URL | `0010-BASIC-FTP.test.ts` | 覆盖（命令入口） |
| 2 | IPv4 FTP 下载配置文件 | — | Blocked（需要 FTP 服务器） |
| 3 | IPv4 FTP 上传配置文件 | — | Blocked（需要 FTP 服务器） |
| 4 | IPv6 FTP 上传/下载 | — | Blocked（需要 IPv6 FTP 服务器） |

## 4. 2.4 FTP 服务器

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 使能 FTP Server | `0010-BASIC-FTP_SERVER.test.ts` | Blocked（认证登录） |
| 2 | FTP Server 监听端口 | — | Blocked（认证登录） |
| 3 | FTP Server 超时时间 | — | Blocked（认证登录） |
| 4 | FTP Server 源地址/VRF | — | Blocked（认证登录） |

## 5. 2.5 TFTP 客户端

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | `copy` 命令支持 `tftp://` URL | `0010-BASIC-TFTP.test.ts` | 覆盖（命令入口） |
| 2 | IPv4 TFTP 上传/下载 | — | Blocked（需要 TFTP 服务器） |
| 3 | IPv6 TFTP 上传/下载 | — | Blocked（需要 TFTP 服务器） |

## 6. 2.6 SCP 客户端

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | `copy` 命令支持 `scp://` URL | `0010-BASIC-SCP.test.ts` | 覆盖（命令入口） |
| 2 | IPv4 SCP 上传/下载 | — | Blocked（需要 SCP 服务器） |
| 3 | IPv6 SCP 上传/下载 | — | Blocked（需要 SCP 服务器） |

## 7. 2.7 Telnet

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 使能 Telnet 服务 | `0010-BASIC-TELNET.test.ts` | Blocked（认证登录） |
| 2 | IPv4 Telnet 登录其他设备 | — | Blocked（认证登录） |
| 3 | IPv6 Telnet 登录其他设备 | — | Blocked（认证登录） |

## 8. 2.8 SSH

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | SSH 认证重试次数 | `0010-BASIC-SSH.test.ts` | Blocked（认证登录） |
| 2 | RSA / ED25519 密钥生成与导入 | — | Blocked（认证登录） |
| 3 | SSH 用户名密码与公钥认证 | — | Blocked（认证登录） |

## 9. 2.9 时间与时区

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 配置时区并查询 | `0010-BASIC-TIME_TIMEZONE.test.ts` | 覆盖 |
| 2 | 删除时区恢复默认 | `0010-BASIC-TIME_TIMEZONE.test.ts` | 覆盖 |
| 3 | 配置夏令时起止时间与偏移 | `0020-BASIC-TIME_TIMEZONE.test.ts` | 覆盖 |
| 4 | 手动设置系统日期时间 | — | Blocked（避免影响共享设备时间与日志） |

## 10. 2.10 证书

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 查询当前 License/证书文件 | `0010-BASIC-CERTIFICATE.test.ts` | 覆盖 |
| 2 | 查询证书 Feature Set | `0010-BASIC-CERTIFICATE.test.ts` | 覆盖 |
| 3 | 生成 UDI 并上传 | — | Blocked（需要 FTP 服务器） |
| 4 | 导入证书并重启生效 | — | Blocked（需要证书文件与重启） |

## 11. 2.11 RPC API

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | RPC API 状态查询 | `0010-BASIC-RPC_API.test.ts` | 覆盖 |
| 2 | 使能/关闭 RPC API | — | Blocked（HTTP 服务占用 TCP 80） |
| 3 | HTTP Basic 认证模式 | — | Blocked（认证相关，按环境要求跳过） |
| 4 | RPC API 端口/SSL/VRF | — | Blocked（当前版本无对应命令） |

## 12. 2.12 HTTP

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 加载 Web 镜像失败时的错误处理 | `0010-BASIC-HTTP.test.ts` | 覆盖 |
| 2 | 配置 SSL 最小 TLS 版本 | `0020-BASIC-HTTP.test.ts` | 覆盖 |
| 3 | 使能/关闭 HTTP/HTTPS 服务 | — | Blocked（需要合法 Web 镜像） |
| 4 | 配置 HTTP 源地址/端口 | — | Blocked（当前版本命令交互/行为不稳定） |

## 13. 2.13 诊断信息

| # | 功能点 | 用例 | 状态 |
| --- | --- | --- | --- |
| 1 | 使能 diagnostic-information discard | `0010-BASIC-DIAGNOSTIC_INFO.test.ts` | 覆盖 |
| 2 | 查询丢包原因表 | `0010-BASIC-DIAGNOSTIC_INFO.test.ts` | 覆盖 |
| 3 | 关闭功能并查询状态 | `0010-BASIC-DIAGNOSTIC_INFO.test.ts` | 覆盖 |

## 14. 覆盖结论

- 可执行功能点已由 `0010~0030` 用例覆盖。
- 认证/登录、外部服务器、Web 镜像、证书导入等依赖环境的功能点标记为 `Blocked`，不作为失败。
- 新增用例均配套 `docs/test-cases/feature/02-BASIC/**/<用例编号>-*.md` 设计文档。
