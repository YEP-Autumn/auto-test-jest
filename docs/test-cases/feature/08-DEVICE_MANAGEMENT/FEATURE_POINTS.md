# 08-DEVICE_MANAGEMENT 设备管理 功能点与场景清单

- 参考：`docs/references/XXX_UG_md/08_设备管理配置指导.md`
- 说明：本文件列出 UG 二级子模块及其配置类功能点，并附当前已有用例；未列出的场景需继续补设计文档与用例。

## 1. 当前用例统计

| 二级子模块 | 当前用例数 | 当前用例 |
| --- | --- | --- |
| 01-stm STM配置 | 3 | 切换 STM profile 后 show stm prefer 显示下次生效的 profile；STM 支持 profile 切换与容量信息查询；非法 STM profile 被设备拒绝 |
| 02-system_log 系统日志配置 | 5 | 配置日志服务器地址、级别与设施后 show logging 显示对应配置；系统日志支持配置 buffer 大小并显示在 show logging；系统日志支持缓冲区大小、时间戳与模块级别配置；系统日志支持配置远程服务器地址；clear logging buffer 可清空日志缓冲区 |
| 03-mirror 镜像配置 | 4 | 配置本地镜像源与目的端口后 show monitor session 显示会话有效；本地端口镜像将入口流量复制到目的端口；端口镜像支持源端口与目的端口配置；端口镜像支持仅入方向与源 VLAN 配置 |
| 04-device_management 设备管理配置 | 2 | 设备管理支持查询风扇、电源与温度传感器状态；设备管理支持配置温度门限并反映到环境查询 |
| 05-bootrom Bootrom配置 | 1 | 设备支持查询当前与下次启动的 BootRom 镜像信息 |
| 06-startup_diagnostic 启动诊断配置 | 2 | 配置启动诊断级别后 show diagnostic bootup level 显示下次生效级别；启动诊断级别支持 complete，非法级别被拒绝 |
| 07-smart_config Smart Config配置 | 2 | 使能 Smart Config 初始部署后配置查询显示 on；Smart Config 支持 force-deployment 开关并正确回显 |
| 08-reboot_record 重启记录配置 | 2 | 设备支持查询重启记录中的重启类型与时间；重启记录包含重启原因与重启时间字段 |

## 2. UG 功能点清单

### 8.2 系统日志配置  
- 配置日志服务器

### 8.3 镜像配置  
- 配置本地端口镜像
- 配置vlan 作为端口镜像的源
- 配置cpu 作为端口镜像的源
- 配置多目的端口镜像
- 配置远程端口镜像
- 配置cpu 作为镜像目的

### 8.4 设备管理配置  
- 配置串口
- 配置带外管理端口
- 配置温度管理
- 配置风扇管理
- 配置电源管理
- 配置光模块

### 8.7 Smart Config配置  
- Smart Config 典型配置

## 3. 场景补全规则

- 每个功能点至少设计：基线配置、正向验证、反向/边界验证。
- 对影响转发的功能点增加流量测试；无法构造流量的补充观测型用例。
- 每个新增场景同步新增设计文档，并更新本文件与模块 README。

