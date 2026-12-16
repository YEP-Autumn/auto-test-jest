# utils 分层约定

```text
utils/index.ts                 测试用例唯一入口
        │
        ▼
     runtime                   配置、动作、会话、拓扑目录、TestHelper
        │
        ├──────────────► adapters        DUT、Renix、http-stream-linux、TopoApi
        │                    │
        │                    ▼
        │                contracts      后端/传输契约
        │                    │
        │                    ▼
        └──────────────► domain         纯领域模型
                             │
                             ▼
                          shared         零依赖基础工具
```

依赖方向只能从左到右：

- `shared`：`sleep`、`Port` 占位符、日志前缀。
- `domain`：报文模型、`StreamPort`、拓扑类型；不读配置、不做 I/O。
- `contracts`：`TrafficBackend`、`ITransport` 等接口。
- `adapters`：Telnet/SSH、Renix HTTP、http-stream-linux HTTP、codec、`TopoApi`。
- `runtime`：JSON 配置、测试动作、`TrafficSession`、拓扑 DSL/目录、`TestHelper`、组合根。
- `rpc`：thrift 契约与生成代码，保持独立。

## 目录职责

| 目录              | 职责                                             | 允许依赖                          |
| ----------------- | ------------------------------------------------ | --------------------------------- |
| `utils/shared`    | `sleep` / `Port` / 日志前缀                      | 无                                |
| `utils/domain`    | `packet`、`traffic`、`topology` 的纯模型与规则   | `shared`                          |
| `utils/contracts` | 流量后端、DUT 传输契约                           | `domain`                          |
| `utils/adapters`  | 设备、流量后端、拓扑服务的具体实现               | `contracts`、`domain`             |
| `utils/runtime`   | 配置、动作、会话、拓扑目录、`TestHelper`、组合根 | `adapters`、`contracts`、`domain` |
| `utils/rpc`       | Thrift 契约与生成代码                            | 无                                |

`runtime` 内部按职责拆分：

| 目录/文件                             | 职责                                                 |
| ------------------------------------- | ---------------------------------------------------- |
| `runtime/test-helper.ts`              | 对用例暴露的薄门面：DSL、init/destroy/startTest 委托 |
| `runtime/resources/dut-pool`          | DUT 惰性创建、连接、route-mac 回调、断开             |
| `runtime/resources/topology-resource` | 拓扑后端登录、按名称重建/删除拓扑                    |
| `runtime/resources/traffic-resource`  | 逻辑端口登记、TrafficSession 惰性创建与关闭          |
| `runtime/execution/test-runner`       | 步骤顺序、失败短路、cleanup 语义                     |

## 规则

1. 测试用例只 import `@/utils`，不感知 provider / address / codec，也不关心工具模块如何拆分。
2. `domain`、`contracts`、`shared` 不 import `adapters` / `runtime`。
3. `adapters` 只负责“怎么连、怎么发、怎么抓”，不负责逻辑端口解析和测试编排。
4. `runtime` 是唯一读取 `config/env/*.json` 的层。
5. 子目录只保留有明确聚合职责的 `index.ts`；公共入口只有 `utils/index.ts`。
6. 环境配置在 `config/env/default.json` + `config/env/local.json`，由
   `utils/runtime/config/loader.ts` 读取；不再使用环境变量。
7. 旧入口（`utils/stream/**`、`utils/test-helper.ts`、`utils/controller/**`、`RenixPort`）已删除。

## 依赖注入现状

`adapters` 不再直接读取 `runtime/config`：

- `Dut` 由 `DutPool` 注入默认连接参数；
- `TopoApi` 由 `TestHelper` 注入拓扑后端配置；
- `HttpTrafficTransport` / `RenixHttpBackend` 由 `BackendRegistry` 注入服务端配置；
- `HttpStreamLinuxBackend` 由 `BackendRegistry` 注入内部 settings。


## 已知大文件

- `runtime/actions/index.ts` 已拆为 `common.ts` / `types.ts` / `dut.ts` / `traffic.ts`，
  `index.ts` 只做 re-export；
- `runtime/topologies/catalog.ts` 仍保留 26 个内置拓扑的 `LinkConstraint` getter，
  这是为了让 F12 直接跳到拓扑定义处；纯 DSL 已拆到 `runtime/topologies/dsl.ts`。
- `runtime/test-helper.ts` 仍包含 A~L 的便捷包装方法，后续可按需拆分。
