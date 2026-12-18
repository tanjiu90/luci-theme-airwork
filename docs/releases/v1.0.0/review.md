# Release Review — `luci-theme-airwork` `v1.0.0`

- **Release Tag**: `v1.0.0` (`Architecture: all`, License: `Apache-2.0`)
- **Repository**: `tanjiu90/luci-theme-airwork` (`E:\Angent\Projects\luci-theme-airwork`)
- **Review Timestamp**: `2026-12-18T22:08:58+08:00`
- **Reviewer**: Antigravity (`agy`, Mode B — native execution, zero external model calls)
- **Target Scope**: Public GitHub source release + OpenWrt universal installer (`scripts/install.sh`) + prebuilt archive (`luci-theme-airwork-v1.0.0.tar.gz`) + standard package (`luci-theme-airwork_1.0.0-1_all.ipk`)
- **Build Manifest Summary**: `16` payload files (`891368` bytes uncompressed)

## Artifact Digest Baseline

| Artifact | Size (bytes) | SHA-256 |
| --- | ---: | --- |
| `luci-theme-airwork-v1.0.0.tar.gz` | `474352` | `264f003c4e4181fdfec1f75456c7ac30ca55b8b37a88dda4b998054621b39573` |
| `luci-theme-airwork_1.0.0-1_all.ipk` | `475589` | `526ae2d69a30856ebf01817f11cfb58e4a9f29ccb3baa49165d8c0ab4eac1bc0` |
| `SHA256SUMS.txt` | `200` | `fa80cba9074f691766022aadfebe1c3cc26d8acb7dcc6959817bd6c0c29447a5` |
| `scripts/install.sh` | `9001` | `fe6dc9f45cd535f9b576007f672ae08eaf0698c4ced65b1225648d7d458b2b4a` |

---

## Round 1 — Change Scope, Decoupling & Compatibility Review

- **Objective**: Verify clean extraction into a standalone open-source repository with zero proprietary device tokens, zero personal credentials or private infrastructure residue, full compatibility with vanilla OpenWrt ucode LuCI (`23.05` / `24.10` / `25.12+`), safe failure on legacy Lua LuCI (`<= 22.03`), and clean rollback paths.
- **Findings & Fixes Verified**:
  1. CSS, JS (`airwork-ui.js`, `menu-airwork.js`), ucode templates (`header.ut`, `footer.ut`, `sysauth.ut`), `Makefile`, and `uci-defaults` are unified under the `--aw-*` / `.aw-*` / `AirworkUI` / `airwork` namespace with 58/58 light-to-dark color token parity.
  2. `test_zero_legacy_device_tokens_and_lf_only` scans every tracked text file in the repository for CRLF line endings and proprietary hardware identifiers; zero matches found across the entire tree.
  3. `menu-airwork.js` automatically selects Simplified Chinese or English labels from `<html lang>`, preserves standard OpenWrt routes plus dynamic fallback for third-party `/services/*` packages, builds an adaptive 5-slot mobile bar with four unique destinations (never hardcoded cellular slots), and queries `network.interface.dump` once without background polling timers.
  4. `scripts/install.sh` aborts cleanly with an explanatory message if `/usr/share/ucode/luci/template` is absent (`<= 22.03` Lua LuCI), backs up the previous active `luci.main.mediaurlbase` to `/etc/airwork-theme-prev` before switching, rejects unexpected or traversal tarball entries, and supports clean rollback via `--uninstall` (while `.ipk` supports `opkg remove` + `prerm` rollback).
  5. Upstream source workspaces and user routers remain completely unmodified.
- **Round 1 Verdict**: **PASS**

---

## Round 2 — Build, Static Checks, Functional & Visual Verification

- **Objective**: Verify shell/JS syntax, CSS integrity, behavioral DOM/navigation/installer guarantees, deterministic release packaging, checksum verification, and actual browser-rendered visual quality across desktop and mobile themes.
- **Commands & Observed Results**:
  1. `wsl sh -n /mnt/e/Angent/Projects/luci-theme-airwork/scripts/install.sh` — **exit 0** (POSIX `/bin/sh` syntax valid).
  2. `node --check htdocs/luci-static/airwork/airwork-ui.js` & `node --check htdocs/luci-static/resources/menu-airwork.js` (`v24.14.1`) — **exit 0**.
  3. `pytest tests/test_airwork_theme.py -v` (`Python 3.11.9`, `pytest 9.2.0`):
     - `test_zero_legacy_device_tokens_and_lf_only` — **PASSED**
     - `test_css_braces_font_budget_and_theme_token_parity` — **PASSED**
     - `test_js_and_posix_shell_syntax` — **PASSED**
     - `test_node_vm_universal_menu_bilingual_and_native_pill` — **PASSED**
     - `test_install_sh_sandbox_install_and_safe_uninstall` — **PASSED**
     - `test_release_packages_ipk_tarball_and_sums` — **PASSED**
     - Total: **6 passed in 3.70s** (0 failed, 0 skipped). Note: two test-fixture defects found in earlier pre-fix runs (WSL tarball directory entry whitelist + Windows CRLF in mock `uci_state.kv` + Node VM mock `satisfied`/`dispatchpath` LuCI tree schema) were fixed and verified cleanly.
  4. `python scripts/build_release.py --tag v1.0.0` + `wsl bash -lc "cd .../dist/v1.0.0 && sha256sum -c SHA256SUMS.txt"` — produced all 3 release files (`16` payload files, `891368` installed bytes); `sha256sum -c` printed `OK` for both `.tar.gz` and `.ipk`.
  5. Real browser visual inspection (`docs/screenshots/`): `desktop-light.png` (`154306` B), `desktop-dark.png` (`156121` B), `mobile-light.png` (`96493` B), `login-light.png` (`86656` B) visually verified for spacing, contrast, font legibility, and responsive drawer/tabbar layout.
- **Round 2 Verdict**: **PASS**

---

## Round 3 — Pre-Release Backup, Restore Drill & Release Readiness

- **Objective**: Confirm backup recoverability, repository hygiene, rollback readiness, and transparent reporting of environment scope prior to publishing on GitHub.
- **Backup & Restore Verification**:
  1. Gitignored artifacts (`dist/`, `backups/`, `exports/`, `tmp/`, `.pytest_cache/`, `__pycache__/`) are excluded cleanly from source tracking via `.gitignore`.
  2. Before GitHub push, a complete local pre-release archive in `backups/v1.0.0/` captures a full `git bundle` (`--all`), copies of `dist/v1.0.0/` (`tar.gz`, `.ipk`, `SHA256SUMS.txt`), `BACKUP-SHA256SUMS.txt`, and `RESTORE.md`, verified via an isolated temporary directory restore drill (`git clone` + `git fsck --full` + checksum validation + archive unpacking, recorded in gitignored `backups/v1.0.0/restore-drill-proof.json`).
  3. **Production / Cloud Backup Scope Note**: This release is a greenfield public GitHub source & package publication (`tanjiu90/luci-theme-airwork`). Zero live routers, databases, or VPS production services are modified. `rclone` / Google Drive remote is not configured on this Windows host, so backup retention is recorded in the project's local `backups/v1.0.0/` directory rather than claiming an unverified cloud upload.
- **Post-Publish Acceptance Plan**:
  1. Verify `https://api.github.com/repos/tanjiu90/luci-theme-airwork/releases/latest` reports `v1.0.0` with all 3 assets matching local SHA-256 digests and byte lengths.
  2. Verify `https://raw.githubusercontent.com/tanjiu90/luci-theme-airwork/main/scripts/install.sh` returns HTTP 200 with SHA-256 `fe6dc9f45cd535f9b576007f672ae08eaf0698c4ced65b1225648d7d458b2b4a`.
  3. Observe initial GitHub Actions workflow runs (`ci.yml`, `build-packages.yml`) triggered by push/tag.
- **Round 3 Verdict**: **APPROVED FOR PUBLIC GITHUB RELEASE `v1.0.0`**
