# luci-theme-airwork

[中文](README.md) | [English](README_EN.md)

**This branch contains the generic OpenWrt theme v2.0.0 and the F50 Pro theme add-on v2.2.64.** [Build and verification notes](docs/profiles.md). The online installer still targets the published generic release.

- **Generic OpenWrt** (including GL-MT3600BE) offers hotspot sharing on the overview page. Choose a network if more than one is available. Wireless and Interfaces show USB adapters on supported devices.
- **F50 Pro** shows a QR icon next to the local hotspot on the dashboard. On phones, expand the link details to see signal quality, band and usage. The modular packager handles packaging and signing for this build.

**Airwork** is a **Surface-First Light & Deep Slate-Blue Dark workbench theme** for modern **OpenWrt (`23.05` / `24.10` / `25.12+` ucode LuCI)**. Distributed as architecture-independent static assets + ucode `.ut` templates (`Architecture: all`), it works cleanly across `x86_64`, `ARM64`, `MIPS`, and SBC/router targets without modifying any core OpenWrt OS files.

> **Universal by design**: Navigation and mobile quick bars are built 100% from the live LuCI menu tree. Installed packages (OpenClash, PassWall / HomeProxy / Mihomo / Nikki, Tailscale, ZeroTier, WireGuard, ttyd, and any custom `services/*` apps) appear automatically; absent routes are omitted with zero dead links.

---

## Screenshots

| Desktop · Light Workbench (`1440×900`) | Desktop · Deep Slate-Blue Dark (`1440×900`) |
| :---: | :---: |
| ![Desktop Light](docs/screenshots/desktop-light.png) | ![Desktop Dark](docs/screenshots/desktop-dark.png) |

| Mobile · Adaptive 5-Tab Pill Bar (`390×844`) | Centered Minimal Login (`1280×800`) |
| :---: | :---: |
| ![Mobile Light](docs/screenshots/mobile-light.png) | ![Login Light](docs/screenshots/login-light.png) |

---

## Highlights

- **Surface-First Tonal Hierarchy & Dual Modes**: High-legibility Airy Daylight light mode and harmonic Deep Slate-Blue dark mode with WCAG 2.2 AA contrast targets plus `@media (prefers-contrast: more)` and Windows `forced-colors` accessibility rules.
- **Self-Hosted Subset Typography**: Bundles WOFF2 subset **Alibaba PuHuiTi 3.0** Regular + SemiBold (`~356 KiB` total) for crisp rendering even on isolated offline LANs.
- **Adaptive 3-Tier Shell & `Ctrl+K` Command Palette**:
  - At `768px` and above, hover over the sidebar to preview menu labels. The bottom-left icon pins or collapses the sidebar. The browser remembers your preference. Expand the sidebar to see the version and log out.
  - `<768px`: Native `<dialog>` drawer + adaptive 5-item floating bottom pill bar (populates 4 distinct live categories + `More`);
  - `Ctrl+K`: Instant client-side search across all LuCI routes, sub-views, and theme actions.
- **Automatic Bilingual UI (`zh` / `en`)**: Templates and navigation labels automatically switch between Chinese (`zh_*`) and English based on LuCI `<html lang>`.
- **Zero Steady-State Polling & Native Enhancers**:
  - No background `setInterval` RPC polling from the theme shell; the top status pill performs a single `network.interface.dump` lookup cached for 30s in `sessionStorage` (gracefully falling back to `OpenWrt Online` if restricted);
  - Built-in polish for Status Overview, Realtime Graphs, Syslog/Dmesg workbench, Nftables structured firewall tables, OpenClash, and Tailscale;
  - Dynamic `_view_sig` mtime cache-busting appended to `L.env.resource_version` so upgraded LuCI views load cleanly on normal browser refresh.

---

## Compatibility

| OpenWrt Version | LuCI Engine | Package Manager | Recommended Install Method |
| :--- | :--- | :--- | :--- |
| **OpenWrt 25.12+** | ucode (`.ut`) | `apk` (v3) | `install.sh` one-liner, or `.apk` built via GitHub Actions SDK workflow |
| **OpenWrt 24.10 / 23.05** | ucode (`.ut`) | `opkg` | `.ipk` from GitHub Releases, or `install.sh` one-liner |
| **OpenWrt ≤ 22.03** | legacy Lua (`.htm`) | `opkg` | **Not supported** (`install.sh` aborts safely during preflight) |

---

## Installation

### Method 1: One-Line SSH Installer (Works on 23.05 / 24.10 / 25.12+)

Run via router SSH (`curl`, `uclient-fetch`, or `wget`; verifies `SHA256SUMS.txt` and backs up your current theme before switching):

```sh
curl -fsSL https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh | sh
```

Useful flags:
- `--mirror https://gh-proxy.org/`: Use a GitHub HTTPS proxy prefix
- `--version v1.0.0`: Pin a specific release tag
- `--no-activate`: Install without changing the active `luci.main.mediaurlbase`
- `--local /tmp/luci-theme-airwork-v1.0.0.tar.gz`: Offline installation from a downloaded tarball

### Method 2: `.ipk` Package (OpenWrt 23.05 / 24.10)

Download `luci-theme-airwork_1.0.0-1_all.ipk` from [Releases](https://github.com/tanjiu90/luci-theme-airwork/releases), copy it to `/tmp` (or upload in LuCI **System → Software**), and run:

```sh
opkg install /tmp/luci-theme-airwork_1.0.0-1_all.ipk
```

### Method 3: Native `.apk` for OpenWrt 25.12+ (via OpenWrt SDK Workflow)

OpenWrt 25.12 switched to Alpine APK v3 (`apk add`). You can build an `.apk` via the **Build OpenWrt SDK Packages (.ipk & .apk)** GitHub Actions workflow in this repository, copy it to `/tmp`, and install with:

```sh
apk add --allow-untrusted /tmp/luci-theme-airwork-*.apk
```

### Method 4: Build Inside OpenWrt Feed / SDK

Place this repository under `feeds/luci/themes/luci-theme-airwork` (or `package/luci-theme-airwork`):

```sh
make menuconfig   # LuCI -> 3. Themes -> <*> luci-theme-airwork
make package/luci-theme-airwork/compile V=s
```

### Switching Themes Manually

Go to **System → System → Language and Style → Design** and choose **Airwork**, or run:

```sh
uci set luci.main.mediaurlbase='/luci-static/airwork'
uci commit luci
```

---

## Safe Uninstall / Rollback

Running `--uninstall` restores the backed-up previous theme (or falls back to an existing `/www/luci-static/{bootstrap,argon,aurora}` directory), commits UCI, and verifies rollback BEFORE removing Airwork files:

```sh
curl -fsSL https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh | sh -s -- --uninstall
```

If installed via `opkg` or `apk`:

```sh
opkg remove luci-theme-airwork      # 23.05 / 24.10
apk del luci-theme-airwork          # 25.12+
```

---

## Customization, Building & Testing

- Edit CSS design variables in [`htdocs/luci-static/airwork/airwork-tokens.css`](htdocs/luci-static/airwork/airwork-tokens.css).
- Build local release archives (`.tar.gz`, `.ipk`, `SHA256SUMS.txt`):

```sh
python scripts/build_release.py --profile generic
python scripts/build_release.py --profile f50pro
```

- Run the automated hygiene, Node VM, and WSL installer sandbox test suite:

```sh
python -m pytest tests -v
```

---

## License & Attribution

- Source code: **[Apache License 2.0](LICENSE)**
- Bundled Alibaba PuHuiTi 3.0 subset fonts: free for personal and commercial use under the Alibaba PuHuiTi Font License (see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)).
- Built for [OpenWrt LuCI](https://github.com/openwrt/luci).
