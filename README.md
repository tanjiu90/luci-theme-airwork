# luci-theme-airwork

[中文](README.md) | [English](README_EN.md)

**当前源码包含通用主题 v2.0.0 和 F50 Pro 主题扩展 v2.2.64。** [查看两种构建方式](docs/profiles.md)。下方在线安装命令仍使用已发布的通用版本。

- **通用 OpenWrt**（含 GL-MT3600BE）在总览点击「热点分享」，有多个热点时先选择要分享的网络。「无线 Wi-Fi」和「接口与设备」会在支持的设备上显示 USB 网卡。
- **F50 Pro** 在运行看板点击「本机热点」旁的二维码图标。手机竖屏下点击「链路详情」即可查看信号质量、频段和流量。构建产物需按原有模块化扩展流程打包和签名。

**Airwork** 是一款面向现代 **OpenWrt（23.05 / 24.10 / 25.12+ ucode LuCI）** 的 **Surface-First 空气感浅色与深空蓝灰暗夜双模工作台主题**，纯前端与 `.ut` 模板实现（`Architecture: all`），适配 `x86_64`、`ARM64`、`MIPS` 等任意架构路由器，无需修改 OpenWrt 核心系统文件即可热安装与安全回退卸载。

> **为什么可以通用移植到几乎所有现代 OpenWrt？**
> 菜单与导航完全基于实时 LuCI 菜单树动态驱动——系统装了什么插件就展示什么入口（OpenClash、PassWall / HomeProxy / Mihomo / Nikki、Tailscale、ZeroTier、WireGuard、ttyd 及任意未知三方包会自动归组），未安装的模块自动隐藏，没有任何硬编码死链或厂商私有设备依赖。

---

## 界面预览

| 桌面端 · 浅色空气感工作台 (`1440×900`) | 桌面端 · 深空蓝灰暗夜模式 (`1440×900`) |
| :---: | :---: |
| ![Desktop Light](docs/screenshots/desktop-light.png) | ![Desktop Dark](docs/screenshots/desktop-dark.png) |

| 移动端 · 5 项悬浮底栏 (`390×844`) | 居中极简登录页 (`1280×800`) |
| :---: | :---: |
| ![Mobile Light](docs/screenshots/mobile-light.png) | ![Login Light](docs/screenshots/login-light.png) |

---

## 核心特性

- **Surface-First 层次与双主题自适应**：默认高亮清晰、对比度符合 WCAG 2.2 AA 的空气感浅色工作台，支持顶栏一键切换 **跟随系统 / 浅色 / 暗夜** 并兼容高对比度无障碍模式（`prefers-contrast: more`、`forced-colors: active`）。
- **自托管精简中文字体**：内置经过子集化优化的 **Alibaba PuHuiTi 3.0** WOFF2 字体（Regular + SemiBold，总计约 `356 KiB`），离线内网管理同样保持清晰一致的桌面与移动端排版。
- **三层响应式架构与 `Ctrl+K` 命令面板**：
  - `≥768px` 默认显示图标栏。移入侧栏可预览菜单，点击左下角侧栏图标可固定或收起，浏览器记住选择。展开时底部显示版本号和退出图标。
  - `<768px` 切换为桌面感原生 `<dialog>` 抽屉 + 移动端 5 项自适应底部药丸导航（按路由器实际已安装模块动态分配「总览 / 监控或无线 / 网络 / 代理或服务 / 更多」）；
  - 全局支持 `Ctrl+K` 快捷检索任意页面、子菜单与外观主题切换指令。
- **中英文双语界面**：模板与导航脚本根据浏览器/LuCI `<html lang>` 自动适配中文（`zh_*`）与英文界面。
- **零稳态后台轮询 & 原生视图增强**：
  - 主题壳不开启任何后台 `setInterval` 轮询；顶栏状态胶囊通过单次 `network.interface.dump` 获取 WAN 在线与 IPv4/IPv6 状态（30 秒会话缓存，无权限或无 WAN 时优雅回退显示 `OpenWrt 在线`）；
  - 为原生「系统概览 / 实时图表 / Syslog & Dmesg 日志工作台 / Nftables 防火墙规则树 / OpenClash / Tailscale」提供卡片化排版、吸顶工具栏与水平观测表格容器；
  - `header.ut` 动态监测 LuCI 视图与菜单目录 `mtime` 并注入 `L.env.resource_version`（`-aw-<ver>-<sig>`），升级插件前端 JS 后普通刷新（F5）即可加载新代码。

---

## 版本与安装包兼容性

| OpenWrt 版本 | LuCI 引擎 | 包管理器 | 推荐安装方式 |
| :--- | :--- | :--- | :--- |
| **OpenWrt 25.12+** | ucode (`.ut`) | `apk` (v3) | `install.sh` 一键脚本，或通过 GitHub Actions SDK 工作流构建 `.apk` |
| **OpenWrt 24.10 / 23.05** | ucode (`.ut`) | `opkg` | Release 中的 `.ipk` 包，或 `install.sh` 一键脚本 |
| **OpenWrt ≤ 22.03** | 旧版 Lua (`.htm`) | `opkg` | **不支持**（安装脚本会在前置校验阶段提示并安全中止） |

---

## 安装方法

### 方式一：SSH 一键脚本安装（推荐，全版本适用）

通过路由器 SSH 终端执行（支持 `curl`、`uclient-fetch` 或 `wget`，自动校验 `SHA256SUMS.txt` 并备份当前主题以便安全卸载）：

```sh
# 1) GitHub 直连安装
curl -fsSL https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh | sh

# 若路由器处于国内网络，可使用镜像前缀加速（示例）
curl -fsSL https://gh-proxy.org/https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh | sh -s -- --mirror https://gh-proxy.org/

# 若设备仅有 OpenWrt 自带 uclient-fetch（无 curl）
uclient-fetch -qO /tmp/airwork-install.sh https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh && sh /tmp/airwork-install.sh
```

常用参数：
- `--version v1.0.0`：指定安装标签版本
- `--no-activate`：仅安装注册主题，不自动替换当前正在使用的 `luci.main.mediaurlbase`
- `--local /tmp/luci-theme-airwork-v1.0.0.tar.gz`：离线本地 tar 包安装

### 方式二：安装 `.ipk`（适用于 OpenWrt 23.05 / 24.10）

从 [Releases](https://github.com/tanjiu90/luci-theme-airwork/releases) 下载 `luci-theme-airwork_1.0.0-1_all.ipk` 上传到路由器 `/tmp`（或直接在 LuCI **「系统 → 软件包 → 上传软件包」** 安装）：

```sh
opkg install /tmp/luci-theme-airwork_1.0.0-1_all.ipk
```

### 方式三：OpenWrt 25.12+ `.apk` 包安装（SDK 构建产物）

由于 OpenWrt 25.12 将包格式切换为 APK v3 并启用本地信任密钥校验，第三方 `.apk` 需通过 SDK 编译后携带 `--allow-untrusted` 安装：
1. 在本仓库 GitHub Actions 手动触发 **「Build OpenWrt SDK Packages (.ipk & .apk)」** 工作流下载 `openwrt-25.12-apk` 产物；
2. 上传到路由器 `/tmp` 后执行：

```sh
apk add --allow-untrusted /tmp/luci-theme-airwork-*.apk
```

### 方式四：随固件源码一起编译（OpenWrt Feed / SDK）

将本仓库放入 `feeds/luci/themes/luci-theme-airwork`（或 `package/luci-theme-airwork`）：

```sh
make menuconfig
# 进入 LuCI -> 3. Themes -> 选中 <*> luci-theme-airwork
make package/luci-theme-airwork/compile V=s
```

### 切换主题

安装器默认已自动切换至 **Airwork**；若使用 `--no-activate` 或需切回其他主题，可进入 LuCI **「系统 → 系统 → 语言和界面 → 主题（Design）」** 选择 **Airwork**，或通过命令切换：

```sh
uci set luci.main.mediaurlbase='/luci-static/airwork'
uci commit luci
```

---

## 安全卸载与回退

使用 `--uninstall` 会先将 `luci.main.mediaurlbase` 恢复为安装前记录的原主题（若无记录则回退至系统已存在的 `bootstrap` / `argon` / `aurora`），验证 `uci commit luci` 成功后再清理主题文件，避免界面丢失：

```sh
curl -fsSL https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh | sh -s -- --uninstall
```

如果是通过 `opkg` / `apk` 安装的，直接使用对应包管理器卸载：

```sh
opkg remove luci-theme-airwork      # 23.05 / 24.10
apk del luci-theme-airwork          # 25.12+
```

---

## 自定义外观与本地开发

- **设计 Token**：修改 [`htdocs/luci-static/airwork/airwork-tokens.css`](htdocs/luci-static/airwork/airwork-tokens.css) 中的 `--aw-accent`、`--aw-bg`、`--r-panel` 等 CSS 变量即可整体定制主色调、浅/暗表面与圆角层级。
- **本地打包 Release 产物**：

```sh
python scripts/build_release.py --profile generic
python scripts/build_release.py --profile f50pro
```

- **本地自动化验证**：

```sh
python -m pytest tests -v
```

---

## 开源协议与致谢

- 本项目源码采用 **[Apache License 2.0](LICENSE)** 开源协议。
- 内置字体 **Alibaba PuHuiTi 3.0**（阿里巴巴普惠体，WOFF2 子集）依据官方字体授权可免费用于个人与商业用途，详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- 基于 [OpenWrt LuCI](https://github.com/openwrt/luci) ucode 模板体系构建。
