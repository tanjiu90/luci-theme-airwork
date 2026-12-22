"""Automated hygiene, Node VM behavioral, WSL sandbox installer, and IPK/tarball tests for luci-theme-airwork."""
from __future__ import annotations

import hashlib
import io
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
SCRIPTS_DIR = REPO_ROOT / "scripts"
sys.path.insert(0, str(SCRIPTS_DIR))

from build_release import build_release, sha256_file  # noqa: E402


def _to_posix_shell_path(p: pathlib.Path) -> str:
    if os.name != "nt":
        return str(p.resolve())
    s = p.resolve().as_posix()
    if len(s) >= 2 and s[1] == ":":
        return f"/mnt/{s[0].lower()}{s[2:]}"
    return s


def _run_sh(cmd: str, *, env: dict[str, str] | None = None, cwd: pathlib.Path | None = None) -> subprocess.CompletedProcess[str]:
    merged_env = os.environ.copy()
    if env:
        merged_env.update(env)
    if os.name == "nt":
        assert shutil.which("wsl.exe"), "wsl.exe is required on Windows to verify POSIX sh scripts"
        # Forward custom env vars into WSL via WSLENV
        if env:
            wsl_keys = ":".join(env.keys())
            existing = merged_env.get("WSLENV", "")
            merged_env["WSLENV"] = f"{existing}:{wsl_keys}" if existing else wsl_keys
        argv = ["wsl.exe", "sh", "-c", cmd]
    else:
        argv = ["sh", "-c", cmd]
    return subprocess.run(argv, capture_output=True, text=True, encoding="utf-8", errors="replace", env=merged_env, cwd=str(cwd or REPO_ROOT), timeout=30)


def test_zero_legacy_device_tokens_and_lf_only() -> None:
    forbidden = re.compile(
        r"(" + "|".join([
            r"f50[a-z]*-",
            "f" + "50pro",
            "f" + "50v3",
            "F5" + "0UI",
            "f5" + "0-",
            "_f5" + "0",
            "data-f" + "50",
            "mu" + "300",
            "u30" + "pro",
            "vow" + "ifi",
            "xiao" + "pangxie",
            "\u5c0f\u8783\u87f9",
            r"\bF" + r"50\b",
        ]) + r")",
        re.I,
    )
    skip_dirs = {".git", "dist", "backups", "exports", "tmp", "__pycache__", ".pytest_cache"}
    binary_exts = {".woff2", ".png", ".jpg", ".jpeg", ".gif", ".ico"}

    checked = 0
    for base, folders, names in os.walk(REPO_ROOT):
        folders[:] = [d for d in folders if d not in skip_dirs]
        for name in names:
            p = pathlib.Path(base) / name
            rel = p.relative_to(REPO_ROOT)
            if p.suffix.lower() in binary_exts:
                continue
            raw = p.read_bytes()
            assert b"\r\n" not in raw, f"CRLF line ending found in {rel}"
            if rel.parts[0] not in {"htdocs", "root"} and str(rel.as_posix()) not in {"Makefile", "scripts/install.sh"}:
                continue
            hits = forbidden.findall(raw.decode("utf-8"))
            assert not hits, f"Residual device-specific tokens in {rel}: {sorted(set(hits))}"
            checked += 1
    assert checked >= 15


def test_css_braces_font_budget_and_theme_token_parity() -> None:
    static_dir = REPO_ROOT / "htdocs" / "luci-static" / "airwork"
    css_files = sorted(static_dir.glob("*.css"))
    assert len(css_files) == 9
    assert static_dir / "overview.css" in css_files
    for css_path in css_files:
        txt = css_path.read_text(encoding="utf-8")
        assert txt.count("{") == txt.count("}"), f"Unbalanced braces in {css_path.name}"

    tok_txt = (static_dir / "airwork-tokens.css").read_text(encoding="utf-8")
    root_m = re.search(r":root\s*\{(.*?)\n\}", tok_txt, re.S)
    dark_m = re.search(r':root\[data-theme="dark"\]\s*\{(.*?)\n\}', tok_txt, re.S)
    assert root_m and dark_m
    light_color_vars = set(re.findall(r"(--aw-(?:bg|card|text|border|accent|success|warn|warning|danger|info|input|inset|chrome|backdrop|modal|table|focus|shadow)[a-z0-9-]*)\s*:", root_m.group(1)))
    dark_color_vars = set(re.findall(r"(--aw-(?:bg|card|text|border|accent|success|warn|warning|danger|info|input|inset|chrome|backdrop|modal|table|focus|shadow)[a-z0-9-]*)\s*:", dark_m.group(1)))
    missing_in_dark = sorted(light_color_vars - dark_color_vars)
    # Structural tokens like --aw-font / sizes are in :root only; color vars should map cleanly
    assert len(dark_color_vars) >= 40, f"Too few dark theme tokens: {len(dark_color_vars)}"
    assert not missing_in_dark, f"Missing dark theme tokens: {missing_in_dark}"

    fonts_dir = static_dir / "fonts"
    reg = fonts_dir / "AlibabaPuHuiTi-Regular.woff2"
    semi = fonts_dir / "AlibabaPuHuiTi-SemiBold.woff2"
    assert reg.is_file() and semi.is_file()
    assert reg.stat().st_size + semi.stat().st_size <= 380 * 1024
    assert 'Microsoft YaHei' not in tok_txt and 'Consolas' not in tok_txt
    header = (REPO_ROOT / "root/usr/share/ucode/luci/template/themes/airwork/header.ut").read_text(encoding="utf-8")
    assert "if (misans)" in header
    for name in ("Regular", "Medium", "Semibold", "Bold"):
        assert f"MiSans-{name}.woff2" in header
    assert 'id="aw-overview" hidden' in header


def test_js_and_posix_shell_syntax() -> None:
    node = shutil.which("node")
    assert node, "node is required"
    for js in (
        REPO_ROOT / "htdocs/luci-static/airwork/airwork-ui.js",
        REPO_ROOT / "htdocs/luci-static/airwork/wireless.js",
        REPO_ROOT / "htdocs/luci-static/airwork/hotspot.js",
        REPO_ROOT / "htdocs/luci-static/airwork/usb.js",
        REPO_ROOT / "htdocs/luci-static/airwork/qr-encoder.js",
        REPO_ROOT / "htdocs/luci-static/airwork/overview.js",
        REPO_ROOT / "htdocs/luci-static/resources/menu-airwork.js",
    ):
        r = subprocess.run([node, "--check", str(js)], capture_output=True, text=True, encoding="utf-8", timeout=15)
        assert r.returncode == 0, f"node --check failed on {js}: {r.stderr}"

    for sh in (
        REPO_ROOT / "scripts/install.sh",
        REPO_ROOT / "root/etc/uci-defaults/30_luci-theme-airwork",
    ):
        sh_posix = _to_posix_shell_path(sh)
        r = _run_sh(f'sh -n "{sh_posix}"')
        assert r.returncode == 0, f"sh -n failed on {sh}: {r.stderr}"


def test_node_vm_universal_menu_bilingual_and_native_pill() -> None:
    node = shutil.which("node")
    assert node, "node is required"
    ui_js = (REPO_ROOT / "htdocs/luci-static/airwork/airwork-ui.js").resolve()
    menu_js = (REPO_ROOT / "htdocs/luci-static/resources/menu-airwork.js").resolve()

    harness = r"""
const fs = require('fs');
const vm = require('vm');
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const uiSrc = fs.readFileSync(process.argv[1], 'utf8');
const menuSrc = fs.readFileSync(process.argv[2], 'utf8');

function runScenario(lang, includeThirdParty, rpcResult, packageRoutes = []) {
  let menuMod = null;
  let declaredCalls = [];
  let loadedMod = null;

  function makeEl(tag, id) {
    const cls = new Set();
    const attrs = {};
    let _html = '';
    let _txt = '';
    const el = {
      tagName: String(tag || 'DIV').toUpperCase(),
      id: id || '',
      style: {},
      dataset: {},
      children: [],
      attributes: attrs,
      classList: {
        add(...xs) { xs.forEach(x => x && cls.add(x)); },
        remove(...xs) { xs.forEach(x => cls.delete(x)); },
        toggle(x, f) { const on = f === undefined ? !cls.has(x) : !!f; if (on) cls.add(x); else cls.delete(x); return on; },
        contains(x) { return cls.has(x); },
      },
      set className(v) { cls.clear(); String(v || '').split(/\s+/).filter(Boolean).forEach(x => cls.add(x)); },
      get className() { return Array.from(cls).join(' '); },
      set innerHTML(v) {
        _html = String(v || '');
        if (!_html) this.children = [];
      },
      get innerHTML() { return _html || this.children.map(c => c.outerHTML || c.textContent || '').join(''); },
      set textContent(v) { _txt = String(v ?? ''); },
      get textContent() { return _txt || this.children.map(c => c.textContent || '').join(''); },
      appendChild(c) { if (c) this.children.push(c); return c; },
      prepend(c) { if (c) this.children.unshift(c); },
      setAttribute(k, v) {
        attrs[k] = String(v);
        if (k === 'data-page') this.dataset.page = String(v);
      },
      get href() { return attrs.href || ''; },
      set href(v) { attrs.href = String(v || ''); },
      getAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k) ? attrs[k] : null; },
      hasAttribute(k) { return Object.prototype.hasOwnProperty.call(attrs, k); },
      addEventListener() {},
      removeEventListener() {},
      querySelector(sel) {
        const all = this.querySelectorAll(sel);
        return all.length ? all[0] : null;
      },
      querySelectorAll(sel) {
        const out = [];
        const walk = (n) => {
          if (!n || !n.children) return;
          for (const ch of n.children) {
            if (sel === 'a' && ch.tagName === 'A') out.push(ch);
            else if (sel === 'button' && ch.tagName === 'BUTTON') out.push(ch);
            else if (sel.startsWith('.') && ch.classList && ch.classList.contains(sel.slice(1))) out.push(ch);
            walk(ch);
          }
        };
        walk(this);
        return out;
      },
      contains() { return false; },
      focus() {},
      close() { this.open = false; },
      showModal() { this.open = true; },
    };
    return el;
  }

  const els = {
    'aw-sidebar-nav': makeEl('nav', 'aw-sidebar-nav'),
    'aw-drawer-nav': makeEl('nav', 'aw-drawer-nav'),
    'aw-drawer-quick': makeEl('div', 'aw-drawer-quick'),
    'aw-subhub': makeEl('nav', 'aw-subhub'),
    'aw-mobile-tabbar': makeEl('nav', 'aw-mobile-tabbar'),
    'aw-drawer': makeEl('dialog', 'aw-drawer'),
    'aw-cmdk': makeEl('dialog', 'aw-cmdk'),
    'aw-cmdk-list': makeEl('div', 'aw-cmdk-list'),
    'aw-cmdk-input': makeEl('input', 'aw-cmdk-input'),
    'aw-cmdk-status': makeEl('div', 'aw-cmdk-status'),
    'aw-breadcrumb': makeEl('nav', 'aw-breadcrumb'),
    'aw-page-heading': makeEl('h1', 'aw-page-heading'),
    'aw-live-pill': makeEl('a', 'aw-live-pill'),
    'aw-live-pill-text': makeEl('span', 'aw-live-pill-text'),
    'tabmenu': makeEl('div', 'tabmenu'),
    'topmenu': makeEl('ul', 'topmenu'),
    'maincontent': makeEl('main', 'maincontent'),
  };

  const timers = [];
  const docEl = makeEl('html');
  docEl.lang = lang;
  const bodyEl = makeEl('body');
  const path = packageRoutes.length ? ['admin', 'system', packageRoutes[0]] : ['admin', 'status', 'overview'];
  bodyEl.setAttribute('data-page', path.join('-'));
  bodyEl.setAttribute('data-nav-stamp', `${lang}:root:2.0.0:1-1`);
  bodyEl.setAttribute('data-active-path', path.slice(1).join('/'));

  const storeMap = () => {
    const m = {};
    return {
      getItem: (k) => Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null,
      setItem: (k, v) => { m[k] = String(v); },
      removeItem: (k) => { delete m[k]; }
    };
  };

  const menuTree = {
    name: 'admin',
    children: {
      status: {
        name: 'status', title: 'Status', order: 10,
        children: {
          overview: { name: 'overview', title: 'Overview', order: 1 },
          realtime: { name: 'realtime', title: 'Realtime Graphs', order: 2 },
          logs: {
            name: 'logs', title: 'Logs', order: 3,
            children: {
              syslog: { name: 'syslog', title: 'System Log', order: 1 },
              dmesg: { name: 'dmesg', title: 'Kernel Log', order: 2 }
            }
          },
          processes: { name: 'processes', title: 'Processes', order: 4 }
        }
      },
      network: {
        name: 'network', title: 'Network', order: 20,
        children: {
          network: { name: 'network', title: 'Interfaces', order: 1 },
          wireless: { name: 'wireless', title: 'Wireless', order: 2 },
          dhcp: { name: 'dhcp', title: 'DHCP and DNS', order: 3 },
          firewall: { name: 'firewall', title: 'Firewall', order: 4 },
          diagnostics: { name: 'diagnostics', title: 'Diagnostics', order: 5 }
        }
      },
      system: {
        name: 'system', title: 'System', order: 30,
        children: {
          system: { name: 'system', title: 'System', order: 1 },
          admin: { name: 'admin', title: 'Administration', order: 2 },
          flash: { name: 'flash', title: 'Backup / Flash Firmware', order: 3 },
          reboot: { name: 'reboot', title: 'Reboot', order: 4 }
        }
      }
    }
  };
  for (const name of packageRoutes) {
    menuTree.children.system.children[name] = { name, title: 'Software', order: 5 };
  }
  if (includeThirdParty) {
    menuTree.children.services = {
      name: 'services', title: 'Services', order: 25,
      children: {
        openclash: { name: 'openclash', title: 'OpenClash', order: 1, children: {
          client: { name: 'client', title: 'Client', order: 1 },
          'config-subscribe': { name: 'config-subscribe', title: 'Subscriptions', order: 2 }
        } },
        tailscale: { name: 'tailscale', title: 'Tailscale', order: 2 },
        adguardhome: { name: 'adguardhome', title: 'AdGuard Home', order: 3 }
      }
    };
  }

  function markSat(n) {
    if (!n || typeof n !== 'object') return n;
    if (n.title) n.satisfied = true;
    if (n.children) Object.values(n.children).forEach(markSat);
    return n;
  }
  menuTree.title = 'Administration';
  markSat(menuTree);
  const rootTree = { children: { admin: menuTree } };

  const keyboard = {viewport: {height: 844, addEventListener(event, fn) {
    if (event === 'resize') this.resize = fn;
  }}};
  const sandbox = {
    console, Promise, Math, Date, JSON, Object, Array, String, Number, Boolean, Set, Map, RegExp, Error,
    _: (s) => s,
    E: (tag, attrs, children) => {
      const el = makeEl(tag);
      if (attrs && typeof attrs === 'object') {
        for (const [k, v] of Object.entries(attrs)) {
          if (k === 'class') el.className = v;
          else el.setAttribute(k, v);
        }
      }
      if (Array.isArray(children)) children.forEach(c => { if (c && typeof c === 'object') el.appendChild(c); });
      return el;
    },
    L: {
      env: { scriptname: '/cgi-bin/luci', requestpath: path, dispatchpath: path },
      url: (...parts) => '/cgi-bin/luci/' + parts.filter(Boolean).join('/'),
      bind: (fn, ctx) => fn.bind(ctx),
    },
    document: {
      documentElement: docEl,
      body: bodyEl,
      activeElement: null,
      title: 'Status - Overview - OpenWrt',
      hidden: false,
      getElementById: (id) => els[id] || null,
      querySelector: (sel) => sel === '#tabmenu' ? els.tabmenu : (sel.startsWith('#') ? els[sel.slice(1)] || null : null),
      querySelectorAll: (sel) => sel === '.cbi-section' ? [] : [],
      createElement: (tag) => makeEl(tag),
      createDocumentFragment: () => makeEl('frag'),
      addEventListener: (event, fn) => {
        if (event === 'focusin' || event === 'focusout') keyboard[event] = fn;
      },
      dispatchEvent: () => {},
    },
    navigator: { platform: 'Linux x86_64', userAgent: 'Mozilla/5.0' },
    window: {
      visualViewport: keyboard.viewport,
      innerWidth: 1440,
      innerHeight: 900,
      location: { pathname: '/cgi-bin/luci/admin/status/overview', search: '' },
      addEventListener: () => {},
      dispatchEvent: () => {},
      setTimeout: (fn) => { timers.push(fn); return timers.length; },
      clearTimeout: () => {},
      requestAnimationFrame: (fn) => fn(),
      airworkSetTheme: () => {},
    },
    sessionStorage: storeMap(),
    localStorage: storeMap(),
    MutationObserver: class { observe() {} disconnect() {} },
    baseclass: { extend: (o) => o },
    ui: {
      menu: {
        flushCache: () => {},
        load: () => Promise.resolve(rootTree),
      }
    },
    rpc: {
      declare: (spec) => {
        declaredCalls.push(`${spec.object}.${spec.method}`);
        return () => (rpcResult instanceof Error ? Promise.reject(rpcResult) : Promise.resolve(rpcResult));
      }
    },
  };
  sandbox.window.document = sandbox.document;
  sandbox.window.window = sandbox.window;
  sandbox.self = sandbox.window;

  vm.runInNewContext(uiSrc, sandbox, { filename: 'airwork-ui.js' });
  assert(sandbox.window.AirworkUI && typeof sandbox.window.AirworkUI.toast === 'function', 'AirworkUI missing');

  // Strip LuCI 'require ...'; directives cleanly and bind baseclass/ui/rpc inside IIFE
  const stripped = menuSrc.replace(/'use strict';\s*|'require (baseclass|ui|rpc)';\s*/g, '');
  const wrapped = `(function(baseclass, ui, rpc) {\n'use strict';\n${stripped}\n})(baseclass, ui, rpc)`;
  menuMod = vm.runInNewContext(wrapped, sandbox, { filename: 'menu-airwork.js' });
  assert(menuMod && typeof menuMod.__init__ === 'function', 'menu-airwork did not export baseclass object');
  menuMod.__init__();

  return { sandbox, menuMod, els, declaredCalls, timers, keyboard };
}

(async () => {
  // 1. Vanilla English OpenWrt + active WAN IPv4/IPv6
  const enRun = runScenario('en', false, {
    interface: [{ interface: 'wan', up: true, 'ipv4-address': [{ address: '198.51.100.2' }], 'ipv6-address': [{ address: '2001:db8::2' }] }]
  });
  await enRun.menuMod.loadMenuSerialized(false);
  enRun.timers.forEach(fn => fn());
  await new Promise(r => setTimeout(r, 20));
  assert(enRun.declaredCalls.every(c => c === 'uci.get' || c === 'network.interface.dump'), 'Unexpected ubus RPC calls: ' + enRun.declaredCalls);
  assert(enRun.els['aw-live-pill-text'].textContent === 'WAN Online · IPv4/IPv6', 'Expected WAN Online pill, got: ' + enRun.els['aw-live-pill-text'].textContent);
  const enTabs = enRun.els['aw-mobile-tabbar'].querySelectorAll('a').map(a => a.href);
  assert(enTabs.length === 4 && new Set(enTabs).size === 4, 'Mobile 5-tab bar must have 4 unique hrefs: ' + JSON.stringify(enTabs));
  const linksOf = (run, id) => run.els[id].querySelectorAll('a');
  const mobileOrder = run => linksOf(run, 'aw-mobile-tabbar').map(a => a.getAttribute('data-mod')).join(',');
  assert(mobileOrder(enRun) === 'overview,wifi,netcfg,monitor', 'Default phone priorities: ' + enTabs);
  assert(enTabs[1].endsWith('/network/wireless') && enTabs[2].endsWith('/network/network'), 'Wi-Fi and network must lead to their own pages');
  const quick = run => linksOf(run, 'aw-drawer-quick').map(a => a.href);
  assert(quick(enRun)[0].endsWith('/network/diagnostics'), 'Diagnostics shortcut must bypass other monitor pages');
  assert(!quick(enRun).some(h => h.includes('openclash')), 'No shortcut without a menu route');
  const {sandbox: {window: phone, document: doc}, keyboard} = enRun;
  const editor = {tagName: 'TEXTAREA'};
  const hidden = () => doc.body.classList.contains('aw-kbd-open');
  phone.innerWidth = 390;
  phone.innerHeight = 844;
  doc.activeElement = editor;
  keyboard.focusin({target: editor});
  assert(hidden(), 'Typing must hide the bottom bar');
  for (const h of [810, 495]) {
    keyboard.viewport.height = h;
    keyboard.viewport.resize();
  }
  assert(hidden(), 'An intermediate animation frame must not leave the bar visible');
  phone.innerHeight = 495;
  keyboard.viewport.resize();
  assert(hidden(), 'Layout viewport can shrink together with the keyboard');
  phone.innerHeight = keyboard.viewport.height = 844;
  keyboard.viewport.resize();
  assert(!hidden(), 'Closing the keyboard must restore navigation even if focus stays');
  keyboard.focusin({target: {tagName: 'INPUT', readOnly: true}});
  assert(!hidden(), 'Read-only fields should keep navigation visible');
  assert(!enRun.els['aw-mobile-tabbar'].innerHTML.includes('SIM'), 'Vanilla OpenWrt must never show SIM tab');
  assert(enRun.els['aw-drawer-quick'].querySelectorAll('a').length >= 2, 'Drawer quick chips must populate');
  const storeLinks = el => el.querySelectorAll('a').filter(a => a.getAttribute('data-mod') === 'store');
  assert(storeLinks(enRun.els['aw-sidebar-nav']).length === 0, 'Missing route must not create a store');
  for (const routes of [['package-manager'], ['opkg'], ['package-manager', 'opkg']]) {
    const example = runScenario('zh_cn', false, {interface: []}, routes);
    await example.menuMod.loadMenuSerialized(false);
    for (const key of ['aw-sidebar-nav', 'aw-drawer-nav']) {
      const links = storeLinks(example.els[key]);
      assert(links.length === 1 && links[0].href.endsWith('system/' + routes[0]), 'Store route lost or duplicated');
      assert(links[0].getAttribute('aria-current') === 'page', 'Store must be active');
      assert(links[0].getAttribute('aria-label') === '扩展商店', 'Store label missing');
    }
    const results = example.menuMod.cmdkItems.filter(it => it.href && it.href.endsWith('system/' + routes[0]));
    assert(results.length === 1 && results[0].keywords.includes('软件包'), 'Package search must be preserved');
  }

  // 2. Chinese OpenWrt + third-party plugins (OpenClash, Tailscale, unknown AdGuard Home) + RPC denied fallback
  const zhRun = runScenario('zh_cn', true, new Error('Access denied'));
  await zhRun.menuMod.loadMenuSerialized(false);
  zhRun.timers.forEach(fn => fn());
  await new Promise(r => setTimeout(r, 20));
  const cmdkUrls = zhRun.menuMod.cmdkItems.map(x => x.href).filter(Boolean);
  assert(mobileOrder(zhRun) === 'overview,wifi,netcfg,openclash', 'Promote installed proxy');
  assert(quick(zhRun).some(h => h.endsWith('/services/openclash/config-subscribe')), 'Subscription missing from drawer');
  assert(cmdkUrls.some(u => u.includes('services/openclash')), 'OpenClash route missing from cmdk');
  assert(cmdkUrls.some(u => u.includes('services/tailscale')), 'Tailscale route missing from cmdk');
  assert(cmdkUrls.some(u => u.includes('services/adguardhome')), 'Unknown 3rd-party services/adguardhome was dropped!');
  assert(zhRun.els['aw-live-pill-text'].textContent === 'OpenWrt 在线' || !zhRun.els['aw-live-pill-text'].textContent, 'Fallback pill failed gracefully');
  for (const scenario of [enRun, zhRun]) {
    const links = scenario.els['aw-sidebar-nav'].querySelectorAll('a');
    assert(links.length > 0 && links.every(a => a.getAttribute('aria-label') && a.getAttribute('aria-label') === a.getAttribute('title')), 'Icon links need accessible names');
    assert(new Set(links.map(a => a.href)).size === links.length, 'Duplicate sidebar destinations');
    assert(links.some(a => a.getAttribute('aria-current') === 'page'), 'Current module missing');
  }

  console.log('NODE_VM_UNIVERSAL_MENU_OK');
})().catch((err) => { console.error(err); process.exit(1); });
"""

    res = subprocess.run([node, "-e", harness, str(ui_js), str(menu_js)], capture_output=True, text=True, encoding="utf-8", timeout=20)
    assert res.returncode == 0 and "NODE_VM_UNIVERSAL_MENU_OK" in res.stdout, f"Node VM test failed:\nSTDOUT:\n{res.stdout}\nSTDERR:\n{res.stderr}"


def test_install_sh_sandbox_install_and_safe_uninstall(tmp_path: pathlib.Path) -> None:
    dist_dir = tmp_path / "dist"
    info = build_release(tag="v2.0.0", out_dir=dist_dir, repo_root=REPO_ROOT)
    tar_meta = info["artifacts"]["luci-theme-airwork-v2.0.0.tar.gz"]
    tar_posix = _to_posix_shell_path(dist_dir / "luci-theme-airwork-v2.0.0.tar.gz")
    inst_posix = _to_posix_shell_path(REPO_ROOT / "scripts/install.sh")

    fake_root = tmp_path / "rootfs"
    fake_root_posix = _to_posix_shell_path(fake_root)

    # 1. Legacy Lua LuCI (no ucode template dir) MUST abort cleanly
    lua_root = tmp_path / "lua_rootfs"
    (lua_root / "etc/config").mkdir(parents=True, exist_ok=True)
    r_lua = _run_sh(
        f'AIRWORK_ROOT="{_to_posix_shell_path(lua_root)}" sh "{inst_posix}" --local "{tar_posix}"'
    )
    assert r_lua.returncode != 0 and "ucode LuCI" in r_lua.stderr

    # 2. Full install + uninstall round-trip on mock ucode rootfs + mock uci
    (fake_root / "usr/share/ucode/luci/template").mkdir(parents=True, exist_ok=True)
    (fake_root / "www/luci-static/bootstrap").mkdir(parents=True, exist_ok=True)
    (fake_root / "etc/config").mkdir(parents=True, exist_ok=True)
    (fake_root / "tmp").mkdir(parents=True, exist_ok=True)
    (fake_root / "tmp/luci-indexcache.stale").write_text("old\n", encoding="utf-8")

    mock_bin = tmp_path / "bin"
    mock_bin.mkdir(parents=True, exist_ok=True)
    uci_state = tmp_path / "uci_state.kv"
    uci_state.write_text("luci.main.mediaurlbase=/luci-static/bootstrap\n", encoding="utf-8", newline="\n")
    uci_state_posix = _to_posix_shell_path(uci_state)
    mock_uci = mock_bin / "uci"
    mock_uci.write_text(
        f"""#!/bin/sh
STATE="{uci_state_posix}"
quiet=0
while [ "$#" -gt 0 ]; do
    case "$1" in
        -q) quiet=1; shift ;;
        -c) shift 2 ;;
        *) break ;;
    esac
done
cmd="$1"; shift || true
case "$cmd" in
    get)
        val="$(grep -E "^$1=" "$STATE" 2>/dev/null | head -n1 | cut -d= -f2- || true)"
        [ -n "$val" ] && printf '%s\\n' "$val" || exit 1 ;;
    set)
        k="${{1%%=*}}"; v="${{1#*=}}"
        grep -v -E "^${{k}}=" "$STATE" > "${{STATE}}.tmp" 2>/dev/null || true
        printf '%s=%s\\n' "$k" "$v" >> "${{STATE}}.tmp"
        mv "${{STATE}}.tmp" "$STATE" ;;
    delete)
        grep -v -E "^$1=" "$STATE" > "${{STATE}}.tmp" 2>/dev/null || true
        mv "${{STATE}}.tmp" "$STATE" ;;
    commit|revert) exit 0 ;;
esac
""",
        encoding="utf-8",
        newline="\n",
    )
    mock_bin_posix = _to_posix_shell_path(mock_bin)
    script = f"""set -eu
chmod +x "{mock_bin_posix}/uci"
export PATH="{mock_bin_posix}:$PATH"
export AIRWORK_ROOT="{fake_root_posix}"
sh "{inst_posix}" --local "{tar_posix}" --sha256 "{tar_meta['sha256']}"
grep -qx '/luci-static/bootstrap' "{fake_root_posix}/etc/airwork-theme-prev"
grep -qx 'luci.main.mediaurlbase=/luci-static/airwork' "{uci_state_posix}"
grep -qx 'luci.themes.Airwork=/luci-static/airwork' "{uci_state_posix}"
test -f "{fake_root_posix}/www/luci-static/airwork/main.css"
test -f "{fake_root_posix}/www/luci-static/resources/menu-airwork.js"
test -f "{fake_root_posix}/usr/share/ucode/luci/template/themes/airwork/header.ut"
test ! -e "{fake_root_posix}/tmp/luci-indexcache.stale"

sh "{inst_posix}" --uninstall
grep -qx 'luci.main.mediaurlbase=/luci-static/bootstrap' "{uci_state_posix}"
! grep -q '^luci.themes.Airwork=' "{uci_state_posix}"
test ! -e "{fake_root_posix}/www/luci-static/airwork"
test ! -e "{fake_root_posix}/www/luci-static/resources/menu-airwork.js"
test ! -e "{fake_root_posix}/usr/share/ucode/luci/template/themes/airwork"
test ! -e "{fake_root_posix}/etc/airwork-theme-prev"
echo "SANDBOX_INSTALL_UNINSTALL_OK"
"""
    r_inst = _run_sh(script)
    assert r_inst.returncode == 0 and "SANDBOX_INSTALL_UNINSTALL_OK" in r_inst.stdout, f"Sandbox failed:\n{r_inst.stdout}\n{r_inst.stderr}"


def test_release_packages_ipk_tarball_and_sums(tmp_path: pathlib.Path) -> None:
    out_dir = tmp_path / "rel"
    res = build_release(tag="v2.0.0", out_dir=out_dir, repo_root=REPO_ROOT)
    assert res["file_count"] == 23 + 2  # 23 theme assets + LICENSE + THIRD_PARTY_NOTICES.md

    tar_p = out_dir / "luci-theme-airwork-v2.0.0.tar.gz"
    ipk_p = out_dir / "luci-theme-airwork_2.0.0-1_all.ipk"
    sums_p = out_dir / "SHA256SUMS.txt"
    assert tar_p.is_file() and ipk_p.is_file() and sums_p.is_file()

    # Verify SHA256SUMS.txt entries
    sum_lines = [ln.strip() for ln in sums_p.read_text(encoding="utf-8").splitlines() if ln.strip()]
    assert len(sum_lines) == 2
    for ln in sum_lines:
        exp_sha, fname = ln.split()
        assert sha256_file(out_dir / fname) == exp_sha

    # Verify IPK structure matches OpenWrt opkg format
    with tarfile.open(ipk_p, "r:gz") as itf:
        names = [m.name for m in itf.getmembers()]
        assert "./debian-binary" in names and "./control.tar.gz" in names and "./data.tar.gz" in names
        assert itf.extractfile("./debian-binary").read() == b"2.0\n"

        ctrl_raw = itf.extractfile("./control.tar.gz").read()
        with tarfile.open(fileobj=io.BytesIO(ctrl_raw), mode="r:gz") as ctf:
            c_names = [m.name for m in ctf.getmembers()]
            assert "./control" in c_names and "./postinst" in c_names and "./prerm" in c_names
            ctrl_txt = ctf.extractfile("./control").read().decode("utf-8")
            assert "Package: luci-theme-airwork\n" in ctrl_txt
            assert "Architecture: all\n" in ctrl_txt
            assert "License: Apache-2.0\n" in ctrl_txt
            assert "Version: 2.0.0-1\n" in ctrl_txt

        data_raw = itf.extractfile("./data.tar.gz").read()
        with tarfile.open(fileobj=io.BytesIO(data_raw), mode="r:gz") as dtf:
            d_names = [m.name for m in dtf.getmembers()]
            assert "./www/luci-static/airwork/main.css" in d_names
            assert "./www/luci-static/airwork/wireless.js" in d_names
            assert "./www/luci-static/airwork/hotspot.js" in d_names
            assert "./www/luci-static/airwork/hotspot.css" in d_names
            assert "./www/luci-static/airwork/wireless.css" in d_names
            assert "./www/luci-static/airwork/qr-encoder.js" in d_names
            assert "./www/luci-static/airwork/overview.js" in d_names
            assert "./www/luci-static/airwork/overview.css" in d_names
            assert not any("MiSans-" in filename for filename in d_names)
            assert "./www/luci-static/resources/menu-airwork.js" in d_names
            assert "./usr/share/ucode/luci/template/themes/airwork/header.ut" in d_names
            assert "./etc/uci-defaults/30_luci-theme-airwork" in d_names
