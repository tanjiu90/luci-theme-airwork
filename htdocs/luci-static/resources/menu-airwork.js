'use strict';
'require baseclass';
'require ui';
'require rpc';

// @menu begin routes
/* ==========================================================================
 * Airwork LuCI Navigation, Dynamic Module IA, Sub-Hub & Page Enhancer
 * - Strictly driven by live OpenWrt LuCI menu tree (zero hardcoded dead links!)
 * - Bilingual zh/en labels auto-selected from <html lang>
 * - Dedicated L2 .aw-subhub (auto-hides on single item / standalone modules)
 * - L3 #tabmenu scoped to local sub-views (realtime/*, system/admin/*)
 * - Flattens status/logs/{syslog,dmesg} & third-party multi-tab plugins cleanly
 * - Zero steady-state background RPC polling from theme shell!
 * ========================================================================== */

var IS_ZH = /^zh/i.test((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || '');

var DOMAIN_DEFS = [
	{ key: 'overview', label: IS_ZH ? '总览与诊断' : 'Overview' },
	{ key: 'network',  label: IS_ZH ? '网络与代理' : 'Network & Services' },
	{ key: 'system',   label: IS_ZH ? '系统运维' : 'System' }
];

var MODULE_DEFS = [
	// Domain 1: Overview & Monitoring
	{
		id: 'overview', domain: 'overview', label: IS_ZH ? '系统概览' : 'Overview', icon: 'overview',
		routes: [
			{ rel: 'status/overview', label: IS_ZH ? '系统概览' : 'Status',   aliases: 'overview status 概览 内存 存储 dhcp' },
			{ rel: 'home',            label: IS_ZH ? '运行看板' : 'Dashboard', aliases: 'dashboard home 看板 首页' }
		]
	},
	{
		id: 'monitor', domain: 'overview', label: IS_ZH ? '监控与诊断' : 'Monitor & Logs', icon: 'chart',
		routes: [
			{ rel: 'status/realtime',     label: IS_ZH ? '实时图表' : 'Realtime',    aliases: 'realtime load bandwidth graph 负载 带宽 无线 连接' },
			{ rel: 'status/logs/syslog',  label: IS_ZH ? '系统日志' : 'System Log',  aliases: 'syslog log 系统日志' },
			{ rel: 'status/logs/dmesg',   label: IS_ZH ? '内核日志' : 'Kernel Log',  aliases: 'dmesg kernel 内核日志' },
			{ rel: 'status/processes',    label: IS_ZH ? '进程' : 'Processes',       aliases: 'processes ps 进程' },
			{ rel: 'status/routesj',      label: IS_ZH ? '路由状态' : 'Routes',      aliases: 'routes 路由表' },
			{ rel: 'status/routes',       label: IS_ZH ? '路由状态' : 'Routes',      aliases: 'routes 路由表' },
			{ rel: 'status/nftables',     label: IS_ZH ? '防火墙状态' : 'Firewall Status', aliases: 'nftables firewall 防火墙' },
			{ rel: 'status/iptables',     label: IS_ZH ? '防火墙状态' : 'Firewall Status', aliases: 'iptables firewall 防火墙' },
			{ rel: 'status/channel_analysis', label: IS_ZH ? '信道分析' : 'Channel Analysis', aliases: 'wifi channel 信道' },
			{ rel: 'network/diagnostics', label: IS_ZH ? '网络诊断' : 'Diagnostics', aliases: 'ping traceroute nslookup diagnostics 诊断' }
		]
	},

	// Domain 2: Network & Services
	{
		id: 'wifi', domain: 'network', label: IS_ZH ? '无线 Wi-Fi' : 'Wireless', icon: 'wifi',
		routes: [
			{ rel: 'network/wireless',      label: IS_ZH ? '无线热点' : 'Wireless', aliases: 'wireless wifi ap ssid usb qr code hotspot share 无线 网卡 热点分享 分享热点 二维码 扫码' },
			{ rel: 'network/wifi-repeater', aliases: 'repeater wwan 中继' }
		]
	},
	{
		id: 'netcfg', domain: 'network', label: IS_ZH ? '网络配置' : 'Network', icon: 'network',
		routes: [
			{ rel: 'network/network',  label: IS_ZH ? '接口与设备' : 'Interfaces', aliases: 'interface wan lan vlan usb tethering 网卡 共享上网 接口 设备' },
			{ rel: 'network/dhcp',     label: IS_ZH ? 'DHCP 与 DNS' : 'DHCP & DNS', aliases: 'dhcp lease static dnsmasq 租约' },
			{ rel: 'network/dns',      label: 'DNS', aliases: 'dns resolver' },
			{ rel: 'network/firewall', label: IS_ZH ? '防火墙' : 'Firewall', aliases: 'firewall zone port forward nat 防火墙 端口转发' },
			{ rel: 'network/routes',   label: IS_ZH ? '静态路由' : 'Static Routes', aliases: 'static route 静态路由' },
			{ rel: 'network/switch',   label: IS_ZH ? '交换机' : 'Switch', aliases: 'switch vlan 交换机' }
		]
	},
	{
		id: 'openclash', domain: 'network', label: 'OpenClash', icon: 'services',
		routes: [
			{ relPrefix: 'services/openclash', aliases: 'openclash clash proxy rules 代理 节点' }
		]
	},
	{
		id: 'proxy', domain: 'network', label: IS_ZH ? '代理服务' : 'Proxy', icon: 'services',
		routes: [
			{ relPrefix: 'services/passwall',     aliases: 'passwall proxy' },
			{ relPrefix: 'services/passwall2',    aliases: 'passwall2 proxy' },
			{ relPrefix: 'services/homeproxy',    aliases: 'homeproxy sing-box' },
			{ relPrefix: 'services/mihomo',       aliases: 'mihomo clash' },
			{ relPrefix: 'services/nikki',        aliases: 'nikki mihomo' },
			{ relPrefix: 'services/shadowsocksr', aliases: 'ssr ssrplus shadowsocks' },
			{ relPrefix: 'services/vssr',         aliases: 'vssr helloworld' }
		]
	},
	{
		id: 'vpn', domain: 'network', label: IS_ZH ? 'VPN 与组网' : 'VPN & Mesh', icon: 'network',
		routes: [
			{ rel: 'services/tailscale', aliases: 'tailscale mesh vpn 组网' },
			{ rel: 'services/zerotier',  aliases: 'zerotier vpn 组网' },
			{ relPrefix: 'vpn',          aliases: 'vpn wireguard openvpn' }
		]
	},
	// Domain 3: System
	{
		id: 'store', domain: 'system', label: IS_ZH ? '扩展商店' : 'Extension Store', icon: 'store',
		routes: [
			{ rel: 'system/package-manager', label: IS_ZH ? '软件包' : 'Package Manager', aliases: '扩展商店 应用商店 插件 软件包 主题 store apps extensions luci-app apk opkg software packages' },
			{ rel: 'system/opkg', label: IS_ZH ? '软件包' : 'Software', aliases: '扩展商店 应用商店 插件 软件包 store apps extensions opkg packages' }
		]
	},
	{
		id: 'sys', domain: 'system', label: IS_ZH ? '系统管理' : 'System', icon: 'system',
		routes: [
			{ rel: 'system/system',             label: IS_ZH ? '系统属性' : 'System',           aliases: 'hostname timezone ntp 主机名 时区' },
			{ rel: 'system/admin',              label: IS_ZH ? '管理访问' : 'Administration',   aliases: 'password ssh dropbear 密码 管理' },
			{ rel: 'system/startup',            label: IS_ZH ? '启动项' : 'Startup',            aliases: 'startup init rc.local 启动' },
			{ rel: 'system/crontab',            label: IS_ZH ? '计划任务' : 'Scheduled Tasks',  aliases: 'cron crontab 定时' },
			{ rel: 'system/mounts',             label: IS_ZH ? '挂载点' : 'Mount Points',       aliases: 'mount disk storage 磁盘 挂载' },
			{ rel: 'system/leds',               label: IS_ZH ? 'LED 指示灯' : 'LED Config',     aliases: 'leds 指示灯' },
			{ rel: 'system/flash',              label: IS_ZH ? '备份与刷写' : 'Backup / Flash', aliases: 'flash backup sysupgrade 备份 刷机' },
			{ rel: 'system/attendedsysupgrade', label: IS_ZH ? '在线升级' : 'Attended Sysupgrade', aliases: 'sysupgrade 升级' },
			{ rel: 'system/reboot',             label: IS_ZH ? '重启' : 'Reboot',               aliases: 'reboot 重启' },
			{ rel: 'services/ttyd',             label: IS_ZH ? '网页终端' : 'Terminal (ttyd)',  aliases: 'ttyd shell terminal 终端' }
		]
	},

	// Run after all named modules to avoid duplicating System in Services.
	{
		id: 'services', domain: 'network', label: IS_ZH ? '扩展与服务' : 'Services & Apps', icon: 'addons', dynamicFallback: true,
		routes: []
	}
];

// @menu end routes
var OBS_TABLE_PAGES = {
	'admin-status-overview': true,
	'admin-status-processes': true,
	'admin-status-routesj': true,
	'admin-status-routes': true,
	'admin-status-realtime-connections': true,
	'admin-system-startup': true,
	'admin-system-package-manager': true,
	// @menu begin legacy-packages
	'admin-system-opkg': true,
	// @menu end legacy-packages
	'admin-network-dhcp': true,
	'admin-network-wireless': true
};

var ICONS = {
	// @menu begin store-icon
	store:    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h12l.7 8.3a1.4 1.4 0 0 1-1.4 1.5H3.7a1.4 1.4 0 0 1-1.4-1.5L3 6Z"/><path d="M6 7.5V5a3 3 0 0 1 6 0v2.5"/></svg>',
	// @menu end store-icon
	overview: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="2.2" width="5.6" height="5.6" rx="1.6"/><rect x="10.2" y="2.2" width="5.6" height="5.6" rx="1.6"/><rect x="2.2" y="10.2" width="5.6" height="5.6" rx="1.6"/><rect x="10.2" y="10.2" width="5.6" height="5.6" rx="1.6"/></svg>',
	chart:    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 14.5h13"/><path d="M3.5 11.5l3-3.5 3 2.5 4.5-6"/></svg>',
	// @menu slot radio-icons
	network:  '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="6.5"/><path d="M2.8 9h12.4M9 2.5a10 10 0 0 1 0 13M9 2.5a10 10 0 0 0 0 13"/></svg>',
	wifi:     '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7a9.5 9.5 0 0 1 13 0M5.2 9.8a5.8 5.8 0 0 1 7.6 0M7.7 12.6a2 2 0 0 1 2.6 0"/><circle cx="9" cy="14.7" r="0.9" fill="currentColor" stroke="none"/></svg>',
	// @menu slot phone-icon
	services: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2.2L15 5.6v6.8L9 15.8 3 12.4V5.6L9 2.2z"/><path d="M9 9.2L15 5.6M9 9.2L3 5.6M9 9.2v6.6"/></svg>',
	terminal: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.2" y="3.2" width="13.6" height="11.6" rx="2"/><path d="M5.5 7.2L8 9.2l-2.5 2M9.5 11.2h3"/></svg>',
	system:   '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="9" r="2.6"/><path d="M9 2.5v1.7M9 13.8v1.7M2.5 9h1.7M13.8 9h1.7M4.4 4.4l1.2 1.2M12.4 12.4l1.2 1.2M13.6 4.4l-1.2 1.2M5.6 12.4l-1.2 1.2"/></svg>',
	// @menu slot keys-icon
	addons:   '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2.5v4M9 11.5v4M2.5 9h4M11.5 9h4"/><circle cx="9" cy="9" r="2.6"/></svg>',
	// @menu slot messages-icon
	more:     '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="4.5" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="9" r="1.2" fill="currentColor" stroke="none"/><circle cx="13.5" cy="9" r="1.2" fill="currentColor" stroke="none"/></svg>'
};

// @menu begin rpc
var callUciGet       = rpc.declare({ object: 'uci',               method: 'get',  params: ['config', 'section'], nobatch: true });
var callNetIfaceDump = rpc.declare({ object: 'network.interface', method: 'dump', nobatch: true });
// @menu end rpc

var NAV_SCROLL_KEY = 'airwork.nav.scroll.v1';
// On a phone, the selected tab already names the page. Keep the module in
// the header when that tab is present, and the page name on standalone views.
function breadcrumbLabel(current, moduleName, pageName) {
	current.textContent = '';
	if (!pageName || pageName === moduleName) {
		current.textContent = moduleName;
		return;
	}
	var hub = document.getElementById('aw-subhub');
	var tab = hub && hub.querySelector('[aria-current="page"]');
	var parent = document.createElement('span');
	parent.className = 'aw-crumb-module';
	if (tab && tab.textContent === pageName) parent.classList.add('has-tab');
	var name = document.createElement('span');
	name.textContent = moduleName;
	var separator = document.createElement('span');
	separator.textContent = ' · ';
	parent.appendChild(name);
	parent.appendChild(separator);
	current.appendChild(parent);
	var leaf = document.createElement('span');
	leaf.textContent = pageName;
	current.appendChild(leaf);
}

// Only scroll the tab strip, never the surrounding form or document.
function revealSubpage(hub) {
	if (!hub.clientWidth || hub.scrollWidth <= hub.clientWidth) return;
	var active = hub.querySelector('[aria-current="page"]');
	if (!active) return;
	var strip = hub.getBoundingClientRect();
	var tab = active.getBoundingClientRect();
	if (tab.left < strip.left) hub.scrollLeft += tab.left - strip.left;
	else if (tab.right > strip.right) hub.scrollLeft += tab.right - strip.right;
}

// @menu slot view-helpers

return baseclass.extend({
	__init__: function () {
		var self = this;
		this.cmdkItems = [];
		this._menuGen = 0;
		this._menuLoadQueue = Promise.resolve();
		this._baseTitle = (document.title || '').replace(/^\(\d+\+?\)\s*/, '');
		// @menu slot badge-state
		this._navScrollRestoring = false;
		this._navScrollReady = false;
		this._navUserScrolled = {};
		this.bindShellControls();
		this.syncMenuCacheStamp();
		this.replayCachedNav();
		this.enhancePageWidgets();
		window.awRefreshNav = function () {
			return self.refreshMenuLive();
		};
		this.loadMenuSerialized(false);
		this.initTelemetryPill();
		// @menu slot badge-init
	},

	// @menu slot home-targets
	/* Clear ALL clickable nav links & Ctrl+K entries during invalidation so dead links can never be clicked. */
	clearStaleNavUI: function () {
		// @menu begin nav-reset
		this.cmdkItems = [];
		['aw-sidebar-nav', 'aw-drawer-nav', 'aw-drawer-quick', 'aw-subhub', 'aw-mobile-tabbar', 'tabmenu'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.innerHTML = '';
		});
		// @menu end nav-reset
		var subhub = document.getElementById('aw-subhub');
		if (subhub) subhub.style.display = 'none';
		var tabmenu = document.getElementById('tabmenu');
		if (tabmenu) tabmenu.style.display = 'none';
		var cmdkList = document.getElementById('aw-cmdk-list');
		if (cmdkList) cmdkList.innerHTML = '';
	},

	/* Serialize menu fetches & enforce generation guard so a slow earlier ui.menu.load()
	 * can NEVER overwrite a newer refresh's nav DOM, theme cache, or native ui.menu cache! */
	loadMenuSerialized: function (forceFlush, retriesLeft) {
		var self = this;
		var gen = ++this._menuGen;
		var left = Number(retriesLeft || 0);
		var runFetch = function () {
			if (gen !== self._menuGen) return Promise.resolve();
			if (forceFlush && ui && ui.menu) {
				if (typeof ui.menu.flushCache === 'function') ui.menu.flushCache();
				ui.menu.menu = null;
			}
			if (!ui || !ui.menu || typeof ui.menu.load !== 'function') return Promise.resolve();
			return ui.menu.load().then(function (tree) {
				if (gen !== self._menuGen) {
					// Superseded by a newer refresh: flush any cache just written by this stale response
					if (typeof ui.menu.flushCache === 'function') ui.menu.flushCache();
					ui.menu.menu = null;
					return;
				}
				self.render(tree);
			}).catch(function () {
				// Always reset ui.menu.menu on rejection so a rejected Promise is never permanently cached!
				if (ui && ui.menu) {
					if (typeof ui.menu.flushCache === 'function') ui.menu.flushCache();
					ui.menu.menu = null;
				}
				if (gen !== self._menuGen) return;
				// Refresh failed (e.g. rpcd restarting): keep stale nav/caches cleared instead of showing dead links
				if (forceFlush) {
					self.clearStaleNavUI();
					try {
						sessionStorage.removeItem('airwork.nav.v1');
						sessionStorage.removeItem('airwork.menu.stamp');
					} catch (e) {}
					if (left > 0 && typeof window.setTimeout === 'function') {
						window.setTimeout(function () {
							if (gen === self._menuGen) self.loadMenuSerialized(true, left - 1);
						}, 1500);
					}
				}
			});
		};
		this._menuLoadQueue = (this._menuLoadQueue || Promise.resolve()).then(runFetch, runFetch);
		return this._menuLoadQueue;
	},

	refreshMenuLive: function () {
		try {
			sessionStorage.removeItem('airwork.nav.v1');
			sessionStorage.removeItem('airwork.menu.stamp');
		} catch (e) {}
		this.clearStaleNavUI();
		if (ui && ui.menu) {
			if (typeof ui.menu.flushCache === 'function') ui.menu.flushCache();
			ui.menu.menu = null;
		}
		return this.loadMenuSerialized(true, 2);
	},

	/* Invalidate native LuCI session menu cache + theme HTML cache whenever server-side
	 * menu.d / enabled.list / lang / user / theme stamp changes (zero dead links after hot-plug). */
	syncMenuCacheStamp: function () {
		try {
			var stamp = document.body.getAttribute('data-nav-stamp') || '';
			var prev = sessionStorage.getItem('airwork.menu.stamp') || '';
			if (!stamp || prev !== stamp) {
				sessionStorage.removeItem('airwork.nav.v1');
				if (ui && ui.menu) {
					if (typeof ui.menu.flushCache === 'function') ui.menu.flushCache();
					ui.menu.menu = null;
				}
			}
		} catch (e) {}
	},

	readNavScroll: function () {
		try {
			var raw = JSON.parse(sessionStorage.getItem(NAV_SCROLL_KEY) || 'null');
			if (!raw || typeof raw !== 'object') return {};
			var out = {};
			if (typeof raw.side === 'number' && isFinite(raw.side) && raw.side >= 0) out.side = Math.round(raw.side);
			// @menu slot read-scroll
			return out;
		} catch (e) {
			return {};
		}
	},

	saveNavScroll: function (partial) {
		if (!partial || typeof partial !== 'object') return;
		try {
			// @menu begin save-scroll
			if (typeof partial.side !== 'number' || !isFinite(partial.side) || partial.side < 0) return;
			var side = Math.round(partial.side);
			if (side !== this.readNavScroll().side) sessionStorage.setItem(NAV_SCROLL_KEY, JSON.stringify({ side: side }));
			// @menu end save-scroll
		} catch (e) {}
	},

	hasNavContent: function (el) {
		return !!(el && ((el.children && el.children.length > 0) || el.innerHTML));
	},

	captureNavScroll: function () {
		if (this._navScrollRestoring || !this._navScrollReady) return;
		var partial = {};
		var sideNav = document.getElementById('aw-sidebar-nav');
		if (this.hasNavContent(sideNav) && typeof sideNav.scrollTop === 'number') {
			partial.side = sideNav.scrollTop;
		}
		// @menu slot capture-scroll
		this.saveNavScroll(partial);
	},

	ensureNavItemVisible: function (container, activeSelector) {
		if (!container || !activeSelector || typeof container.querySelector !== 'function') return false;
		var active = container.querySelector(activeSelector);
		if (!active) return false;
		var curTop = Number(container.scrollTop || 0);
		var pad = 4;
		if (container.clientHeight > 0 && typeof container.getBoundingClientRect === 'function' && typeof active.getBoundingClientRect === 'function') {
			var cRect = container.getBoundingClientRect();
			var aRect = active.getBoundingClientRect();
			if (cRect && aRect && cRect.height > 0 && aRect.height > 0) {
				var relTop = aRect.top - cRect.top;
				var relBottom = aRect.bottom - cRect.top;
				if (relTop >= pad && relBottom <= cRect.height - pad) return false;
				var nextTop = Math.max(0, Math.round(curTop + relTop - (cRect.height - aRect.height) / 2));
				container.scrollTop = nextTop;
				return true;
			}
		}
		if (container.clientHeight > 0 && active.offsetHeight > 0) {
			var aTop = Number(active.offsetTop || 0);
			var aBottom = aTop + Number(active.offsetHeight || 0);
			if (aTop >= curTop + pad && aBottom <= curTop + container.clientHeight - pad) return false;
			container.scrollTop = Math.max(0, Math.round(aTop - (container.clientHeight - active.offsetHeight) / 2));
			return true;
		}
		return false;
	},

	restoreNavScroll: function (opts) {
		opts = opts || {};
		var saved = this.readNavScroll();
		var userScrolled = this._navUserScrolled || (this._navUserScrolled = {});
		// @menu begin scroll-targets
		var specs = [
			{ id: 'aw-sidebar-nav', key: 'side', sel: '.aw-nav-item.is-active' }
		];
		// @menu end scroll-targets
		var prevRestoring = !!this._navScrollRestoring;
		this._navScrollRestoring = true;
		var restoredAny = false;
		try {
			for (var i = 0; i < specs.length; i++) {
				var sp = specs[i];
				var el = document.getElementById(sp.id);
				if (!this.hasNavContent(el)) continue;
				if (opts.fromRaf && userScrolled[sp.key]) continue;
				if (typeof saved[sp.key] === 'number' && saved[sp.key] >= 0) {
					el.scrollTop = saved[sp.key];
				}
				if (opts.ensureActive) {
					if (this.ensureNavItemVisible(el, sp.sel)) {
						var upd = {};
						upd[sp.key] = el.scrollTop;
						this.saveNavScroll(upd);
					}
				}
				restoredAny = true;
			}
		} finally {
			this._navScrollRestoring = prevRestoring;
			if (restoredAny) this._navScrollReady = true;
		}
	},

	bindNavScrollPersistence: function () {
		var self = this;
		var userScrolled = this._navUserScrolled || (this._navUserScrolled = {});
		var bindOne = function (id, key) {
			var el = document.getElementById(id);
			if (!el || (el.dataset && el.dataset.awScrollBound === '1')) return;
			if (el.dataset) el.dataset.awScrollBound = '1';
			var markUser = function () { userScrolled[key] = true; };
			['wheel', 'touchstart', 'pointerdown'].forEach(function (evName) {
				el.addEventListener(evName, markUser, { passive: true });
			});
			el.addEventListener('scroll', function () {
				if (self._navScrollRestoring || !self._navScrollReady) return;
				if (!self.hasNavContent(el)) return;
				var upd = {};
				upd[key] = el.scrollTop;
				self.saveNavScroll(upd);
			}, { passive: true });
			el.addEventListener('click', function (ev) {
				var link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
				if (link) self.captureNavScroll();
			});
		};
		bindOne('aw-sidebar-nav', 'side');
		// @menu slot bind-scroll
		if (!this._navPagehideBound) {
			this._navPagehideBound = true;
			window.addEventListener('pagehide', function () {
				self.captureNavScroll();
			});
		}
	},

	replayCachedNav: function () {
		try {
			var stamp = document.body.getAttribute('data-nav-stamp') || '';
			var verified = sessionStorage.getItem('airwork.menu.stamp') || '';
			if (!stamp || verified !== stamp) return;
			var cached = JSON.parse(sessionStorage.getItem('airwork.nav.v1') || 'null');
			if (!cached || cached.stamp !== stamp) return;
			this._navScrollRestoring = true;
			try {
				var nav = document.getElementById('aw-sidebar-nav');
				if (nav && !nav.firstChild && cached.sideHtml) {
					nav.innerHTML = cached.sideHtml;
				}
				// @menu slot restore-rail
			} finally {
				this._navScrollRestoring = false;
			}
			this.restoreNavScroll({ ensureActive: false });
			// @menu slot restore-badges
		} catch (e) {}
	},

	openNavDrawer: function (triggerEl) {
		var self = this;
		var drawer = document.getElementById('aw-drawer');
		if (!drawer || drawer.open) return;
		if (window.AirworkUI && window.AirworkUI.isOpen && window.AirworkUI.isOpen()) return;
		if (document.body.classList.contains('modal-overlay-active')) return;
		this._drawerOpener = triggerEl || document.activeElement || null;
		drawer.showModal();
		var drawNav = document.getElementById('aw-drawer-nav');
		if (drawNav) {
			this.ensureNavItemVisible(drawNav, '.aw-nav-item.is-active');
			if (typeof window.requestAnimationFrame === 'function') {
				window.requestAnimationFrame(function () {
					self.ensureNavItemVisible(drawNav, '.aw-nav-item.is-active');
				});
			}
		}
		// @menu begin drawer-open
		['aw-mobile-open', 'aw-mobile-more'].forEach(function (id) {
			var b = document.getElementById(id);
			if (b) b.setAttribute('aria-expanded', 'true');
		});
		// @menu end drawer-open
	},

	bindShellControls: function () {
		var self = this;
		this.bindNavScrollPersistence();

		// Mobile & Tablet <dialog> navigation drawer
		var drawer = document.getElementById('aw-drawer');
		var closeBtn = document.getElementById('aw-drawer-close');
		var resetDrawerState = function () {
			// @menu begin drawer-close
			['aw-mobile-open', 'aw-mobile-more'].forEach(function (id) {
				var b = document.getElementById(id);
				if (b) b.setAttribute('aria-expanded', 'false');
			});
			// @menu end drawer-close
			var opener = self._drawerOpener;
			self._drawerOpener = null;
			if (opener && opener.isConnected && typeof opener.focus === 'function') {
				try { opener.focus(); } catch (e) {}
			}
		};
		var closeDrawer = function () {
			if (drawer && drawer.open) {
				drawer.close();
				return;
			}
			resetDrawerState();
		};
		// @menu begin drawer-bind
		var mobileOpen = document.getElementById('aw-mobile-open');
		if (mobileOpen) mobileOpen.addEventListener('click', function () { self.openNavDrawer(mobileOpen); });
		// @menu end drawer-bind
		if (drawer) {
			if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
			var drawerDownOut = false;
			drawer.addEventListener('pointerdown', function (ev) {
				var sheet = drawer.querySelector('.aw-drawer-sheet');
				drawerDownOut = !!(sheet && !sheet.contains(ev.target));
			});
			drawer.addEventListener('pointerup', function (ev) {
				var sheet = drawer.querySelector('.aw-drawer-sheet');
				if (drawerDownOut && sheet && !sheet.contains(ev.target)) closeDrawer();
				drawerDownOut = false;
			});
			drawer.addEventListener('close', resetDrawerState);
		}

		// Soft keyboard avoidance for mobile bottom tabbar (excludes non-text inputs + visualViewport recovery)
		var NON_TEXT_TYPES = { checkbox: 1, radio: 1, button: 1, submit: 1, reset: 1, range: 1, color: 1, file: 1, hidden: 1 };
		var entryHeight = 0, entryWidth = 0;
		var isTextEntry = function (el) {
			if (!el || !el.tagName || el.readOnly || el.disabled) return false;
			if (el.isContentEditable) return true;
			var tag = el.tagName.toUpperCase();
			if (tag === 'TEXTAREA') return true;
			if (tag === 'INPUT') {
				var tp = String(el.type || 'text').toLowerCase();
				return !NON_TEXT_TYPES[tp];
			}
			return false;
		};
		document.addEventListener('focusin', function (ev) {
			if (window.innerWidth >= 768) return;
			if (isTextEntry(ev.target)) {
				if (entryWidth !== window.innerWidth) entryHeight = 0;
				entryWidth = window.innerWidth;
				entryHeight = Math.max(entryHeight, window.innerHeight);
				document.body.classList.add('aw-kbd-open');
			}
		});
		document.addEventListener('focusout', function () {
			window.setTimeout(function () {
				if (!isTextEntry(document.activeElement)) {
					entryHeight = 0;
					document.body.classList.remove('aw-kbd-open');
				}
			}, 80);
		});
		// Keyboard animations emit several resize events. Some browsers also
		// shrink innerHeight, so compare with the height before editing began.
		function syncKeyboard() {
			if (entryWidth !== window.innerWidth) entryHeight = 0;
			var height = window.visualViewport ? window.visualViewport.height : window.innerHeight;
			var editing = window.innerWidth < 768 && isTextEntry(document.activeElement);
			document.body.classList.toggle('aw-kbd-open',
				editing && height < Math.max(entryHeight, window.innerHeight) * 0.85);
		}
		if (window.visualViewport && window.visualViewport.addEventListener)
			window.visualViewport.addEventListener('resize', syncKeyboard);
		window.addEventListener('resize', syncKeyboard);

		// Command palette (Ctrl+K / Cmd+K)
		var isMac = /Mac|iP(ad|hone|od)/.test(navigator.platform || '');
		var kbd = document.getElementById('aw-cmdk-kbd');
		if (kbd) kbd.textContent = isMac ? '⌘K' : 'Ctrl K';

		var cmdkBtn = document.getElementById('aw-cmdk-trigger');
		var cmdkDlg = document.getElementById('aw-cmdk');
		var cmdkInp = document.getElementById('aw-cmdk-input');
		var cmdkClose = document.getElementById('aw-cmdk-close');
		var cmdkStatus = document.getElementById('aw-cmdk-status');
		if (cmdkDlg && cmdkInp) {
			self._cmdkOpener = null;
			var openCmdk = function () {
				if (window.AirworkUI && window.AirworkUI.isOpen && window.AirworkUI.isOpen()) return;
				if (document.body.classList.contains('modal-overlay-active')) return;
				if (document.querySelector('dialog[open]:not(#aw-cmdk)')) return;
				if (cmdkDlg.open) { cmdkDlg.close(); return; }
				self._cmdkOpener = document.activeElement;
				cmdkInp.value = '';
				self.renderCmdkResults('');
				cmdkDlg.showModal();
				cmdkInp.focus();
			};
			cmdkDlg.addEventListener('close', function () {
				cmdkInp.setAttribute('aria-expanded', 'false');
				if (cmdkStatus) cmdkStatus.textContent = '';
				var opener = self._cmdkOpener;
				self._cmdkOpener = null;
				try {
					if (opener && opener.isConnected && typeof opener.focus === 'function') opener.focus();
					else if (cmdkBtn && cmdkBtn.isConnected && typeof cmdkBtn.focus === 'function') cmdkBtn.focus();
				} catch (e) {}
			});
			if (cmdkBtn) cmdkBtn.addEventListener('click', openCmdk);
			if (cmdkClose) cmdkClose.addEventListener('click', function () { cmdkDlg.close(); });
			var cmdkDownOut = false;
			cmdkDlg.addEventListener('pointerdown', function (ev) {
				var shell = cmdkDlg.querySelector('.aw-cmdk-shell');
				cmdkDownOut = !!(shell && !shell.contains(ev.target));
			});
			cmdkDlg.addEventListener('pointerup', function (ev) {
				var shell = cmdkDlg.querySelector('.aw-cmdk-shell');
				if (cmdkDownOut && shell && !shell.contains(ev.target)) cmdkDlg.close();
				cmdkDownOut = false;
			});
			cmdkInp.addEventListener('input', function () {
				self.renderCmdkResults(cmdkInp.value);
			});
			cmdkInp.addEventListener('keydown', function (ev) {
				// @menu slot keyboard-input
				if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
					ev.preventDefault();
					self.moveCmdkSelection(ev.key === 'ArrowDown' ? 1 : -1);
				} else if (ev.key === 'Enter') {
					var sel = document.querySelector('#aw-cmdk-list .aw-cmdk-row.is-selected');
					if (sel) { ev.preventDefault(); sel.click(); }
				}
			});
			document.addEventListener('keydown', function (ev) {
				if (ev.isComposing) return;
				var mod = isMac ? (ev.metaKey && !ev.ctrlKey) : (ev.ctrlKey && !ev.metaKey);
				if (mod && !ev.altKey && !ev.shiftKey && String(ev.key || '').toLowerCase() === 'k') {
					ev.preventDefault();
					openCmdk();
				}
			});
		}
	},

	/* Read a raw menu node's OWN satisfied/titled children WITHOUT LuCI getChildren()'s
	 * alias-target overwrite (which strips children from alias parents like status/logs & status/realtime). */
	getOwnChildren: function (node) {
		var children = [];
		if (!node || !node.children || typeof node.children !== 'object') return children;
		for (var k in node.children) {
			if (!Object.prototype.hasOwnProperty.call(node.children, k)) continue;
			var c = node.children[k];
			if (!c || !c.satisfied) continue;
			if (!Object.prototype.hasOwnProperty.call(c, 'title')) continue;
			children.push(Object.assign({}, c, { name: k }));
		}
		return children.sort(function (a, b) {
			var wA = (a.order != null) ? a.order : 1000;
			var wB = (b.order != null) ? b.order : 1000;
			if (wA !== wB) return wA - wB;
			if (L && typeof L.naturalCompare === 'function') return L.naturalCompare(a.name, b.name);
			return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
		});
	},

	/* Collect authoritative available routes from live LuCI menu tree */
	indexLiveRoutes: function (rootNode) {
		var self = this;
		var routeMap = {};
		var allRoutes = [];
		var sections = this.getOwnChildren(rootNode);

		sections.forEach(function (sec) {
			if (!sec || !sec.name || sec.name === 'logout') return;
			var sub = self.getOwnChildren(sec);
			if (sub.length === 0) {
				var rel1 = sec.name;
				// @menu slot hidden-sections
				var item1 = {
					rel: rel1,
					section: sec.name,
					title: _(sec.title),
					href: L.url(rootNode.name, sec.name),
					node: sec,
					children: []
				};
				routeMap[rel1] = item1;
				allRoutes.push(item1);
				return;
			}
			sub.forEach(function (child) {
				if (!child || !child.name) return;
				var rel2 = sec.name + '/' + child.name;
				// @menu slot hidden-routes
				var grand = self.getOwnChildren(child);
				// Flatten status/logs/{syslog,dmesg} and services/openclash/* into first-class sub-hub links
				if ((rel2 === 'status/logs' || rel2 === 'services/openclash') && grand.length > 0) {
					grand.forEach(function (g) {
						if (!g || !g.name) return;
						var rel3 = rel2 + '/' + g.name;
						var item3 = {
							rel: rel3,
							section: sec.name,
							title: _(g.title),
							href: L.url(rootNode.name, sec.name, child.name, g.name),
							node: g,
							children: []
						};
						routeMap[rel3] = item3;
						allRoutes.push(item3);
					});
					return;
				}
				var item2 = {
					rel: rel2,
					section: sec.name,
					title: _(child.title),
					href: L.url(rootNode.name, sec.name, child.name),
					node: child,
					children: grand.map(function (g) {
						return {
							rel: rel2 + '/' + g.name,
							name: g.name,
							title: _(g.title),
							href: L.url(rootNode.name, sec.name, child.name, g.name)
						};
					})
				};
				routeMap[rel2] = item2;
				allRoutes.push(item2);
			});
		});
		return { map: routeMap, list: allRoutes };
	},

	render: function (tree) {
		var modeUl = document.querySelector('#modemenu');
		if (modeUl) modeUl.innerHTML = '';
		var modes = this.getOwnChildren(tree);
		var activeMode = null;

		modes.forEach(function (child, idx) {
			var isAct = L.env.requestpath.length ? child.name === L.env.requestpath[0] : idx === 0;
			if (modeUl) {
				modeUl.appendChild(E('li', { 'class': isAct ? 'active' : '' }, [
					E('a', { 'href': L.url(child.name) }, [_(child.title)])
				]));
			}
			if (isAct) activeMode = child;
		});
		// @menu begin mode-switch
		if (modeUl && modeUl.children.length > 1) modeUl.style.display = '';
		// @menu end mode-switch

		var curSegs = (L.env.dispatchpath || []).slice(1);
		var curPath2 = curSegs.slice(0, 2).join('/');
		var curPath3 = curSegs.slice(0, 3).join('/');

		if (activeMode) {
			this.renderV3Shell(activeMode, curSegs, curPath2, curPath3);
		}

		// Render L3 #tabmenu ONLY for genuine 3rd-level local switchers (NOT flattened status/logs or openclash subhub!)
		var tabContainer = document.querySelector('#tabmenu');
		if (tabContainer) {
			tabContainer.innerHTML = '';
			tabContainer.style.display = 'none';
			if (tabContainer.classList) tabContainer.classList.remove('aw-tabmenu-docked');
		}
		if (curPath2 !== 'status/logs' && curPath2 !== 'services/openclash' && (L.env.dispatchpath || []).length >= 3) {
			var node = tree, url = '';
			for (var i = 0; i < 3 && node; i++) {
				var seg = L.env.dispatchpath[i];
				node = node.children && node.children[seg];
				url = url + (url ? '/' : '') + seg;
			}
			if (node) this.renderTabMenu(node, url, 0);
		}
		this.dockTabMenus();
		this.enhanceRealtimeHeader();
		this.dedupSectionHeadings();
	},

	renderV3Shell: function (rootNode, curSegs, curPath2, curPath3) {
		var self = this;
		var live = this.indexLiveRoutes(rootNode);
		// @menu begin module-state
		var hasKeysAddon = false;
		var claimed = {};
		var domainLabelByKey = {};
		DOMAIN_DEFS.forEach(function (d) { domainLabelByKey[d.key] = d.label; });
		// @menu end module-state

		var modules = [];
		var activeModule = null;
		var activeItem = null;
		var cmdk = [];

		MODULE_DEFS.forEach(function (mdef) {
			var items = [];
			var hasPrefixMatch = false;
			mdef.routes.forEach(function (rdef) {
				if (rdef.relPrefix) {
					var prefix = rdef.relPrefix + '/';
					var prefixMatched = [];
					live.list.forEach(function (liveItem) {
						if (liveItem.rel !== rdef.relPrefix && liveItem.rel.indexOf(prefix) !== 0) return;
						if (claimed[liveItem.rel]) return;
						claimed[liveItem.rel] = true;
						var isActP = (curPath3 === liveItem.rel) || (curPath2 === liveItem.rel) || (curSegs[0] === liveItem.rel);
						var pEntry = {
							rel: liveItem.rel,
							label: liveItem.title,
							href: liveItem.href,
							active: isActP,
							aliases: rdef.aliases || '',
							children: liveItem.children || []
						};
						items.push(pEntry);
						prefixMatched.push(pEntry);
						cmdk.push({
							title: pEntry.label,
							groupLabel: mdef.label,
							href: pEntry.href,
							keywords: pEntry.rel + ' ' + pEntry.aliases + ' ' + liveItem.title
						});
					});
					if (prefixMatched.length && (curPath2 === rdef.relPrefix || curPath3.indexOf(prefix) === 0)) {
						hasPrefixMatch = true;
					}
					return;
				}
				var liveItem = live.map[rdef.rel];
				if (!liveItem) return;
				claimed[rdef.rel] = true;
				// @menu begin shortcut-visibility
				if (false && rdef.hideWhenKeysInstalled && hasKeysAddon) {
					// Still searchable in Ctrl+K as advanced route without polluting main nav
					cmdk.push({
						title: rdef.label + '（高级）',
						groupLabel: mdef.label,
						href: liveItem.href,
						keywords: rdef.rel + ' ' + (rdef.aliases || '')
					});
					return;
				}
				// @menu end shortcut-visibility
				var isAct = (curPath3 === rdef.rel) || (curPath2 === rdef.rel) || (curSegs[0] === rdef.rel);
				var entry = {
					rel: rdef.rel,
					label: rdef.label || liveItem.title,
					href: liveItem.href,
					active: isAct,
					aliases: rdef.aliases || '',
					children: liveItem.children || []
				};
				items.push(entry);
				cmdk.push({
					title: entry.label,
					groupLabel: mdef.label,
					href: entry.href,
					keywords: entry.rel + ' ' + entry.aliases + ' ' + liveItem.title
				});
				entry.children.forEach(function (sub) {
					cmdk.push({
						title: entry.label + ' · ' + sub.title,
						groupLabel: mdef.label,
						href: sub.href,
						keywords: sub.rel + ' ' + entry.aliases
					});
				});
			});

			// If dynamicFallback module, sweep EVERY remaining unclaimed live route so 0 installed plugins are orphaned!
			if (mdef.dynamicFallback) {
				live.list.forEach(function (liveItem) {
					if (claimed[liveItem.rel]) return;
					claimed[liveItem.rel] = true;
					var isAct = (curPath3 === liveItem.rel) || (curPath2 === liveItem.rel) || (curSegs[0] === liveItem.rel);
					var entry = {
						rel: liveItem.rel,
						label: liveItem.title,
						href: liveItem.href,
						active: isAct,
						aliases: liveItem.section,
						children: liveItem.children || []
					};
					items.push(entry);
					cmdk.push({
						title: entry.label,
						groupLabel: mdef.label,
						href: entry.href,
						keywords: entry.rel + ' ' + liveItem.section
					});
				});
			}

			if (!items.length) return;
			var modActive = items.some(function (x) { return x.active; }) || hasPrefixMatch;
			var modObj = {
				id: mdef.id,
				domain: mdef.domain,
				label: mdef.label,
				icon: mdef.icon,
				// @menu slot module-options
				standalone: !!mdef.standalone,
				href: items[0].href,
				items: items,
				active: modActive
			};
			modules.push(modObj);
			if (modActive) {
				activeModule = modObj;
				activeItem = items.find(function (x) { return x.active; }) || (hasPrefixMatch ? null : items[0]);
			}
		});

		// @menu begin palette-actions
		// Add theme actions to Command Palette
		cmdk.push(
			{ title: IS_ZH ? '切换主题：浅色模式（默认）' : 'Theme: Light (Default)', groupLabel: IS_ZH ? '外观' : 'Appearance', theme: 'light', keywords: 'theme light 浅色 白天' },
			{ title: IS_ZH ? '切换主题：暗夜模式' : 'Theme: Dark', groupLabel: IS_ZH ? '外观' : 'Appearance', theme: 'dark', keywords: 'theme dark 暗色 深色' },
			{ title: IS_ZH ? '切换主题：跟随系统' : 'Theme: Follow System', groupLabel: IS_ZH ? '外观' : 'Appearance', theme: 'system', keywords: 'theme system auto 自动' }
		);
		// @menu end palette-actions
		this.cmdkItems = cmdk;

		// 1. Render Left Sidebar & Drawer (12 modules in 4 domains)
		var buildSidebar = function (container) {
			if (!container) return;
			var frag = document.createDocumentFragment();
			DOMAIN_DEFS.forEach(function (dom) {
				var list = modules.filter(function (m) { return m.domain === dom.key; });
				if (!list.length) return;
				var grp = document.createElement('div');
				grp.className = 'aw-nav-group';
				var lbl = document.createElement('div');
				lbl.className = 'aw-nav-group-label';
				lbl.textContent = dom.label;
				grp.appendChild(lbl);

				var ul = document.createElement('ul');
				ul.className = 'aw-nav-list';
				list.forEach(function (m) {
					var li = document.createElement('li');
					var a = document.createElement('a');
					a.className = 'aw-nav-item' + (m.active ? ' is-active' : '');
					a.href = m.href;
					a.setAttribute('data-mod', m.id);
					a.setAttribute('title', m.label);
					// @menu begin compact-label
					a.setAttribute('aria-label', m.label);
					// @menu end compact-label
					if (m.active) a.setAttribute('aria-current', 'page');

					var ic = document.createElement('span');
					ic.className = 'aw-nav-ico';
					ic.setAttribute('aria-hidden', 'true');
					ic.innerHTML = ICONS[m.icon] || ICONS.system;

					var tx = document.createElement('span');
					tx.className = 'aw-nav-text';
					tx.textContent = m.label;

					a.appendChild(ic);
					a.appendChild(tx);
					li.appendChild(a);
					ul.appendChild(li);
				});
				grp.appendChild(ul);
				frag.appendChild(grp);
			});
			container.innerHTML = '';
			container.appendChild(frag);
		};

		var sideNav = document.getElementById('aw-sidebar-nav');
		var drawNav = document.getElementById('aw-drawer-nav');
		// @menu slot rail-target
		var userScrolled = this._navUserScrolled || (this._navUserScrolled = {});
		if (this._navScrollReady) {
			var liveSnap = {};
			if (userScrolled.side && sideNav && sideNav.children && sideNav.children.length > 0 && typeof sideNav.scrollTop === 'number') {
				liveSnap.side = sideNav.scrollTop;
			}
			// @menu slot rail-position
			this.saveNavScroll(liveSnap);
		}

		this._navScrollRestoring = true;
		try {
			buildSidebar(sideNav);
			buildSidebar(drawNav);

			// @menu begin quick-navigation
			var quickRoutes = [
				['network/diagnostics', IS_ZH ? '网络测试' : 'Test'],
				['services/openclash/config-subscribe', IS_ZH ? '配置订阅' : 'Feeds'],
				['status/realtime', IS_ZH ? '实时图表' : 'Charts'],
				['network/dhcp', 'DHCP'],
				['system/system', IS_ZH ? '系统设置' : 'System']
			];
			// @menu end quick-navigation
			var drawerQuick = document.getElementById('aw-drawer-quick');
			if (drawerQuick) {
				drawerQuick.innerHTML = '';
				quickRoutes.forEach(function (spec) {
					if (drawerQuick.children.length >= 3) return;
					var mod = modules.find(function (m) {
						return m.items.some(function (item) { return item.rel === spec[0]; });
					});
					if (!mod) return;
					var qa = document.createElement('a');
					qa.className = 'aw-btn aw-btn--sm aw-btn--accent-soft';
					qa.href = live.map[spec[0]].href;
					qa.setAttribute('data-mod', mod.id);
					qa.textContent = spec[1];
					drawerQuick.appendChild(qa);
				});
			}
		} finally {
			this._navScrollRestoring = false;
		}
		this.restoreNavScroll({ ensureActive: true });
		if (typeof window.requestAnimationFrame === 'function') {
			window.requestAnimationFrame(function () {
				self.restoreNavScroll({ ensureActive: true, fromRaf: true });
			});
		}

		// @menu begin subpages
		// 3. Render L2 Sub-Hub Bar (.aw-subhub) — hide on standalone or single-leaf module!
		var subhub = document.getElementById('aw-subhub');
		if (subhub) {
			var syncSubhubOverflow = function () {
				var canLeft = subhub.scrollLeft > 4;
				var canRight = (subhub.scrollLeft + subhub.clientWidth) < (subhub.scrollWidth - 4);
				subhub.classList.toggle('has-overflow-left', canLeft);
				subhub.classList.toggle('has-overflow-right', canRight);
			};
			var fitSubhub = function () {
				revealSubpage(subhub);
				syncSubhubOverflow();
			};
			if (!subhub.dataset.awOverflowBound) {
				subhub.dataset.awOverflowBound = '1';
				subhub.addEventListener('scroll', syncSubhubOverflow, { passive: true });
				if (typeof window.ResizeObserver === 'function') new window.ResizeObserver(fitSubhub).observe(subhub);
				else window.addEventListener('resize', fitSubhub);
			}
			if (activeModule && !activeModule.standalone && activeModule.items.length > 1) {
				subhub.innerHTML = '';
				activeModule.items.forEach(function (it) {
					var a = document.createElement('a');
					a.className = 'aw-subhub-link' + (it.active ? ' is-active' : '');
					a.href = it.href;
					a.textContent = it.label;
					if (it.rel) a.setAttribute('data-rel', it.rel);
					if (it.active) a.setAttribute('aria-current', 'page');
					subhub.appendChild(a);
				});
				subhub.style.display = 'flex';
				if (typeof window.requestAnimationFrame === 'function') {
					window.requestAnimationFrame(fitSubhub);
				} else {
					fitSubhub();
				}
			} else {
				subhub.innerHTML = '';
				subhub.style.display = 'none';
				subhub.classList.remove('has-overflow-left', 'has-overflow-right');
			}
		}
		// @menu end subpages

		// @menu begin mobile-tabs
		var mobileTabs = [
			['overview', IS_ZH ? '总览' : 'Home'], ['wifi', 'Wi-Fi'],
			['netcfg', IS_ZH ? '网络' : 'Network'],
			['openclash', IS_ZH ? '代理' : 'Proxy'], ['proxy', IS_ZH ? '代理' : 'Proxy'],
			['monitor', IS_ZH ? '监控' : 'Status'], ['vpn', 'VPN'],
			['services', IS_ZH ? '服务' : 'Apps'], ['sys', IS_ZH ? '系统' : 'System'],
			['store', IS_ZH ? '商店' : 'Store']
		];
		var moreLabel = IS_ZH ? '更多' : 'More';
		// @menu end mobile-tabs
		// Only promote destinations present in the current user's live menu.
		var mtab = document.getElementById('aw-mobile-tabbar');
		if (mtab) {
			mtab.innerHTML = '';
			var used = new Set();
			var onBar = false;
			mobileTabs.forEach(function (spec) {
				if (mtab.children.length >= 4 || used.has(spec[1])) return;
				var mod = modules.find(function (m) { return m.id === spec[0]; });
				if (!mod || !mod.href || used.has(mod.href)) return;
				if (spec[2] && mod.items[0].rel !== spec[2]) return;
				used.add(mod.href);
				used.add(spec[1]);
				var a = document.createElement('a');
				a.className = 'aw-mtab' + (mod.active ? ' is-active' : '');
				a.href = mod.href;
				a.setAttribute('data-mod', mod.id);
				if (mod.active) {
					onBar = true;
					a.setAttribute('aria-current', mod.items[0].active ? 'page' : 'location');
				}
				a.innerHTML = ICONS[mod.icon] || ICONS.system;
				var label = document.createElement('span');
				label.textContent = spec[1];
				a.appendChild(label);
				mtab.appendChild(a);
			});
			var drawerEl = document.getElementById('aw-drawer');
			var moreBtn = document.createElement('button');
			moreBtn.type = 'button';
			moreBtn.id = 'aw-mobile-more';
			moreBtn.className = 'aw-mtab' + (activeModule && !onBar ? ' is-active' : '');
			moreBtn.setAttribute('aria-controls', 'aw-drawer');
			moreBtn.setAttribute('aria-expanded', (drawerEl && drawerEl.open) ? 'true' : 'false');
			moreBtn.innerHTML = ICONS.more + '<span>' + moreLabel + '</span>';
			moreBtn.addEventListener('click', function () { self.openNavDrawer(moreBtn); });
			mtab.appendChild(moreBtn);
		}

		// @menu begin page-title
		// 5. Update Top-Bar Breadcrumb (域 › 模块 › 子页) & Accessible <h1> Page Landmark
		var curLabel = activeModule
			? ((activeItem && activeItem.label !== activeModule.label)
				? (activeModule.label + ' · ' + activeItem.label)
				: activeModule.label)
			: '';
		var ph = document.getElementById('aw-page-heading');
		if (ph && curLabel) ph.textContent = curLabel;
		var bc = document.getElementById('aw-breadcrumb');
		if (bc && activeModule) {
			bc.innerHTML = '';
			var s1 = document.createElement('span');
			s1.className = 'aw-crumb-sec';
			s1.textContent = domainLabelByKey[activeModule.domain] || (IS_ZH ? '控制台' : 'Console');
			var sep1 = document.createElement('span');
			sep1.className = 'aw-crumb-sep';
			sep1.textContent = '›';
			var s2 = document.createElement('span');
			s2.className = 'aw-crumb-cur';
			breadcrumbLabel(s2, activeModule.label, activeItem && activeItem.label);
			bc.appendChild(s1);
			bc.appendChild(sep1);
			bc.appendChild(s2);
		}
		// @menu end page-title

		// Always overwrite cache with fresh live tree HTML & verified stamp so hot-plug/unplug is reflected
		try {
			var stampNow = document.body.getAttribute('data-nav-stamp') || '';
			sessionStorage.setItem('airwork.menu.stamp', stampNow);
			sessionStorage.setItem('airwork.nav.v1', JSON.stringify({
				stamp: stampNow,
				// @menu begin cache-fields
				sideHtml: sideNav ? sideNav.innerHTML : ''
				// @menu end cache-fields
			}));
		} catch (e) {}
		// @menu slot refresh-badges
	},

	renderTabMenu: function (tree, url, level) {
		var container = document.querySelector('#tabmenu');
		if (!container) return;
		var ul = E('ul', { 'class': 'tabs' });
		var children = this.getOwnChildren(tree);
		var activeNode = null;
		children.forEach(function (child) {
			var isActive = (L.env.dispatchpath[3 + (level || 0)] === child.name);
			var cls = 'tabmenu-item-' + child.name + (isActive ? ' active' : '');
			ul.appendChild(E('li', { 'class': cls }, [
				E('a', { 'href': L.url(url, child.name) }, [_(child.title)])
			]));
			if (isActive) activeNode = child;
		});
		if (!ul.children.length) return;
		container.appendChild(ul);
		container.style.display = '';
		if (activeNode) this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);
	},

	// @menu begin package-filters
	// Reuse LuCI's search event so paging, updates and installation stay native.
	initStoreFilters: function (view) {
		var input = view.querySelector('input[name="filter"]');
		var panel = input && input.closest('.cbi-section');
		if (!panel || panel.querySelector('.aw-store-filters')) return;
		var group = document.createElement('div');
		group.className = 'aw-store-filters';
		group.setAttribute('role', 'group');
		group.setAttribute('aria-label', IS_ZH ? '软件包分类' : 'Package categories');
		var sync = function () {
			for (var i = 0; i < group.children.length; i++) {
				var btn = group.children[i];
				btn.setAttribute('aria-pressed', String(input.value === btn.value));
			}
		};
		// Translations can mention the app name in their description. Hide them
		// in app/theme listings and restore the user's setting on exit.
		var previousLanguage = null;
		var syncLanguage = function () {
			var active = panel.querySelector('input[name="filter_i18n"]:checked');
			if (!active) return;
			var hide = /^(luci-app-|luci-theme-)/.test(input.value);
			if (hide && previousLanguage === null) previousLanguage = active;
			var target = hide ? panel.querySelector('input[name="filter_i18n"][value="none"]') : previousLanguage;
			if (!hide) previousLanguage = null;
			if (input.value === 'luci-i18n-' && (target || active).value === 'none')
				target = panel.querySelector('input[name="filter_i18n"][value="lang"]');
			if (target) target.checked = true;
		};
		var filter = function (value) {
			input.value = value;
			syncLanguage();
			input.dispatchEvent(new Event('input', { bubbles: true }));
		};
		[
			['luci-app-', IS_ZH ? 'LuCI 扩展' : 'LuCI apps'],
			['luci-theme-', IS_ZH ? '主题' : 'Themes'],
			['luci-i18n-', IS_ZH ? '语言包' : 'Translations'],
			['', IS_ZH ? '全部软件包' : 'All packages']
		].forEach(function (option) {
			var button = document.createElement('button');
			button.type = 'button';
			button.value = option[0];
			button.textContent = option[1];
			button.addEventListener('click', function () { filter(button.value); });
			group.appendChild(button);
		});
		panel.insertBefore(group, panel.firstChild);
		input.addEventListener('input', function () {
			if (previousLanguage && !/^(luci-app-|luci-theme-)/.test(input.value)) syncLanguage();
			sync();
		});
		panel.addEventListener('change', function (ev) {
			if (ev.target.name === 'filter_i18n') previousLanguage = null;
		});
		// LuCI clears the filter without emitting input on both reset controls.
		view.addEventListener('click', function (ev) {
			if (!ev.target.closest('.control-group button, #packages .placeholder a')) return;
			if (!input.value && previousLanguage) {
				syncLanguage();
				input.dispatchEvent(new Event('input', { bubbles: true }));
			}
			sync();
		});
		if (!input.value && !new URLSearchParams(window.location.search).has('query')) filter('luci-app-');
		else sync();
	},

	// @menu end package-filters
	dockTabMenus: function () {
		var page = document.body.getAttribute('data-page') || '';
		var view = document.getElementById('view');
		if (!view) return;

		// Case A: Dock L3 #tabmenu inside the top of the primary white card
		// (realtime/* already sits inside .aw-workspace white card; openclash/* uses L2 .aw-subhub)
		var tm = document.getElementById('tabmenu');
		// @menu slot firewall
		if (tm && tm.children.length > 0
			&& page.indexOf('admin-status-realtime') !== 0
			&& page.indexOf('admin-services-openclash') !== 0) {
			var isVisSec = function (sec) {
				if (!sec || !sec.classList || !sec.classList.contains('cbi-section')) return false;
				if (sec.id === 'cbi-firewall-fwver') return false;
				if (sec.style && sec.style.display === 'none') return false;
				var tt = sec.getAttribute('data-tab-title');
				if (tt != null && sec.getAttribute('data-tab-active') !== 'true') return false;
				return true;
			};
			var target = null;
			for (var m = 0; m < view.children.length; m++) {
				var mapEl = view.children[m];
				if (!mapEl || !mapEl.classList || !mapEl.classList.contains('cbi-map')) continue;
				if (mapEl.style && mapEl.style.display === 'none') continue;
				var hasDirectTabMenu = false;
				for (var mc = 0; mc < mapEl.children.length; mc++) {
					var mch = mapEl.children[mc];
					if (mch && mch.tagName && mch.tagName.toUpperCase() === 'UL'
						&& mch.classList && mch.classList.contains('cbi-tabmenu')) {
						hasDirectTabMenu = true;
						break;
					}
				}
				if (!hasDirectTabMenu) {
					target = mapEl;
					break;
				}
			}
			if (!target) {
				var sections = view.querySelectorAll('.cbi-section');
				for (var i = 0; i < sections.length; i++) {
					if (isVisSec(sections[i])) {
						target = sections[i];
						break;
					}
				}
			}
			// Fallback for views like system/admin/sshkeys (#view > div containing .cbi-section-node)
			if (!target) {
				for (var j = 0; j < view.children.length; j++) {
					var ch = view.children[j];
					if (!ch || !ch.tagName || ch.tagName.toUpperCase() !== 'DIV') continue;
					if (ch.classList && (ch.classList.contains('spinning') || ch.classList.contains('cbi-page-actions'))) continue;
					var hasNode = false;
					for (var k = 0; k < ch.children.length; k++) {
						if (ch.children[k].classList && ch.children[k].classList.contains('cbi-section-node')) {
							hasNode = true;
							break;
						}
					}
					if (hasNode) {
						target = ch;
						break;
					}
				}
			}
			if (target) {
				if (target.classList && target.classList.contains('cbi-map')) {
					target.classList.add('aw-map-tabbed-card');
				}
				if (tm.parentNode !== target) {
					target.insertBefore(tm, target.firstChild);
					if (tm.classList) tm.classList.add('aw-tabmenu-docked');
				}
			}
		}

		// @menu begin packages
		// Case B: Dock package-manager ul.cbi-tabmenu.mode inside top of package table card
		if (page === 'admin-system-package-manager') {
			this.initStoreFilters(view);
			var uls = view.querySelectorAll('ul.cbi-tabmenu');
			for (var u = 0; u < uls.length; u++) {
				var modeUl = uls[u];
				if (!modeUl.classList || !modeUl.classList.contains('mode')) continue;
				if (modeUl.parentNode !== view) continue;
				var nextSec = modeUl.nextElementSibling;
				if (nextSec && nextSec.classList && nextSec.classList.contains('cbi-section')) {
					nextSec.insertBefore(modeUl, nextSec.firstChild);
					modeUl.classList.add('aw-mode-docked');
				}
				break;
			}
		}
		// @menu end packages
	},

	/* Scheme A1: Merge Realtime chart-type tabs (#tabmenu) and interface/radio tabmenu
	 * into one crisp header row (left segmented tabs + right compact <select>). */
	// @menu begin realtime
	enhanceRealtimeHeader: function () {
		var page = document.body.getAttribute('data-page') || '';
		if (page.indexOf('admin-status-realtime') !== 0) return;
		var tm = document.getElementById('tabmenu');
		if (!tm) return;
		if (tm.querySelector('ul.tabs') && tm.classList) {
			tm.classList.add('aw-rt-toolbar');
		}
		var removePicker = function () {
			var old = document.getElementById('aw-rt-picker');
			if (old && old.parentNode) old.parentNode.removeChild(old);
		};
		var map = document.getElementById('map');
		if (!map) {
			removePicker();
			return;
		}
		var tabUl = null;
		for (var i = 0; i < map.children.length; i++) {
			var ch = map.children[i];
			if (ch && ch.tagName && ch.tagName.toUpperCase() === 'UL'
				&& ch.classList && ch.classList.contains('cbi-tabmenu')) {
				tabUl = ch;
				break;
			}
		}
		if (!tabUl) tabUl = map.querySelector('ul.cbi-tabmenu');
		if (!tabUl) {
			removePicker();
			return;
		}
		var items = [];
		var activeIdx = 0;
		for (var j = 0; j < tabUl.children.length; j++) {
			var li = tabUl.children[j];
			if (!li || !li.tagName || li.tagName.toUpperCase() !== 'LI') continue;
			var idx = items.length;
			var isAct = !!(li.classList && li.classList.contains('cbi-tab'));
			if (isAct) activeIdx = idx;
			items.push({
				idx: idx,
				li: li,
				text: String(li.textContent || '').replace(/\s+/g, ' ').trim()
			});
		}
		if (!items.length) {
			removePicker();
			return;
		}
		if (tabUl.classList) tabUl.classList.add('aw-rt-tabmenu-proxied');

		var sig = items.map(function (it) { return it.idx + ':' + it.text; }).join('\n');
		var picker = document.getElementById('aw-rt-picker');
		if (picker && picker.parentNode === tm && picker.dataset && picker.dataset.awSig === sig) {
			var curSel = document.getElementById('aw-rt-select');
			if (curSel && curSel.value !== String(activeIdx)) curSel.value = String(activeIdx);
			return;
		}
		removePicker();

		picker = document.createElement('div');
		picker.id = 'aw-rt-picker';
		picker.className = 'aw-rt-picker';
		if (picker.dataset) picker.dataset.awSig = sig;

		var lbl = document.createElement('label');
		lbl.className = 'aw-rt-picker-label';
		lbl.setAttribute('for', 'aw-rt-select');
		lbl.textContent = page.indexOf('wireless') >= 0 ? '无线射频' : '监控接口';

		var sel = document.createElement('select');
		sel.id = 'aw-rt-select';
		sel.className = 'aw-rt-select';
		sel.setAttribute('aria-label', lbl.textContent);

		items.forEach(function (it) {
			var opt = document.createElement('option');
			opt.value = String(it.idx);
			opt.textContent = it.text;
			if (it.idx === activeIdx) opt.selected = true;
			sel.appendChild(opt);
		});
		sel.value = String(activeIdx);

		sel.addEventListener('change', function () {
			var chosen = parseInt(sel.value, 10);
			var lis = [];
			for (var k = 0; k < tabUl.children.length; k++) {
				var c = tabUl.children[k];
				if (c && c.tagName && c.tagName.toUpperCase() === 'LI') lis.push(c);
			}
			var targetLi = lis[chosen];
			if (!targetLi) return;
			var tgt = (typeof targetLi.querySelector === 'function' ? targetLi.querySelector('a') : null) || targetLi;
			if (typeof tgt.click === 'function') {
				tgt.click();
			} else if (typeof tgt.dispatchEvent === 'function') {
				tgt.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
			}
		});

		picker.appendChild(lbl);
		picker.appendChild(sel);
		tm.appendChild(picker);
		if (typeof window !== 'undefined' && window.AirworkUI && typeof window.AirworkUI.hoverSelect === 'function') {
			window.AirworkUI.hoverSelect(sel, { overlay: true, wrapClass: 'aw-hsel--rt' });
		}
	},
	// @menu end realtime

	dedupSectionHeadings: function () {
		var view = document.getElementById('view');
		if (!view) return;
		var prevHidden = view.querySelectorAll('.aw-dedup-hidden');
		for (var h = 0; h < prevHidden.length; h++) {
			if (prevHidden[h].classList) prevHidden[h].classList.remove('aw-dedup-hidden');
		}
		var page = document.body.getAttribute('data-page') || '';
		var norm = function (s) {
			return String(s || '').replace(/\s+/g, ' ').trim();
		};
		var findDirectTag = function (parent, tagUpper) {
			if (!parent || !parent.children) return null;
			for (var i = 0; i < parent.children.length; i++) {
				var c = parent.children[i];
				if (c && c.tagName && c.tagName.toUpperCase() === tagUpper) return c;
			}
			return null;
		};

		var activeTabText = '';
		var tabLis = document.querySelectorAll('#tabmenu li');
		for (var t = 0; t < tabLis.length; t++) {
			var li = tabLis[t];
			if (li.classList && li.classList.contains('active')) {
				var a = findDirectTag(li, 'A');
				activeTabText = norm(a ? a.textContent : li.textContent);
				break;
			}
		}
		var subhubActEl = document.querySelector('#aw-subhub .is-active');
		var activeSubhubText = subhubActEl ? norm(subhubActEl.textContent) : '';

		// 1. Hide leading card <h3> matching active #tabmenu tab label
		if (activeTabText) {
			var tm = document.getElementById('tabmenu');
			var primaryCard = (tm && tm.parentNode && tm.parentNode.classList && tm.parentNode.classList.contains('cbi-section'))
				? tm.parentNode
				: null;
			if (!primaryCard) {
				var secs = view.querySelectorAll('.cbi-section');
				for (var i = 0; i < secs.length; i++) {
					var s = secs[i];
					if (s.id === 'cbi-firewall-fwver') continue;
					if (s.style && s.style.display === 'none') continue;
					primaryCard = s;
					break;
				}
			}
			if (primaryCard) {
				var h3 = findDirectTag(primaryCard, 'H3');
				if (h3 && (!h3.children || h3.children.length === 0) && norm(h3.textContent) === activeTabText) {
					if (h3.classList) h3.classList.add('aw-dedup-hidden');
				}
			}
		}

		// 2. Hide single-card page's sole <h3> when it repeats the active L2 subhub title
		if (activeSubhubText) {
			var visCards = [];
			var cand = [].concat(
				Array.prototype.slice.call(view.querySelectorAll('.cbi-section')),
				Array.prototype.slice.call(view.querySelectorAll('.mud-sec')),
				Array.prototype.slice.call(view.querySelectorAll('.mud-card'))
			);
			for (var j = 0; j < cand.length; j++) {
				var c = cand[j];
				if (!c || visCards.indexOf(c) >= 0) continue;
				if (c.id === 'cbi-firewall-fwver') continue;
				if (c.style && c.style.display === 'none') continue;
				var tt = c.getAttribute('data-tab-title');
				if (tt != null && c.getAttribute('data-tab-active') !== 'true') continue;
				var nested = false;
				var p = c.parentNode;
				while (p && p !== view) {
					if (p.classList && (p.classList.contains('cbi-section') || p.classList.contains('mud-sec') || p.classList.contains('mud-card'))) {
						nested = true;
						break;
					}
					p = p.parentNode;
				}
				if (!nested) visCards.push(c);
			}
			if (visCards.length === 1) {
				var h3b = findDirectTag(visCards[0], 'H3');
				if (h3b && (!h3b.children || h3b.children.length === 0) && norm(h3b.textContent) === activeSubhubText) {
					if (h3b.classList) h3b.classList.add('aw-dedup-hidden');
				}
			}
		}

		// 3. Clean leading delimiter on #mud-sms-stat once SMS <h2> is hidden
		if (page === 'admin-modem-sms') {
			var smsStat = document.getElementById('mud-sms-stat');
			if (smsStat && smsStat.textContent) {
				var cleaned = String(smsStat.textContent).replace(/^\s*·\s*/, '');
				if (cleaned !== smsStat.textContent) smsStat.textContent = cleaned;
			}
		}
	},

	enhanceDnsOpenClashNotice: function () {
		var page = document.body.getAttribute('data-page') || '';
		if (page !== 'admin-network-dns') return;
		var view = document.getElementById('view');
		var mapEl = document.getElementById('cbi-dhcp');
		var dnsmasqEl = document.getElementById('cbi-dhcp-dnsmasq');
		if (!view || !mapEl || !dnsmasqEl) return;
		if (document.getElementById('aw-dns-oc-banner') || (view.dataset && view.dataset.awDnsOcChecked === '1')) return;
		if (view.dataset) view.dataset.awDnsOcChecked = '1';

		callUciGet('openclash', 'config').then(function (res) {
			if (!view.isConnected || !mapEl.isConnected || !dnsmasqEl.isConnected) return;
			if (document.getElementById('aw-dns-oc-banner')) return;
			var vals = (res && res.values) ? res.values : (res || {});
			var enabled = String(vals.enable || '') === '1';
			var redir = (vals.enable_redirect_dns != null && String(vals.enable_redirect_dns) !== '0')
				|| (vals.redirect_dns != null && String(vals.redirect_dns) !== '0');
			if (!enabled || !redir) return;

			var port = String(vals.dns_port || '7874').trim() || '7874';
			var rawMode = String(vals.operation_mode || vals.en_mode || 'fake-ip').toLowerCase();
			var modeLabel = rawMode.indexOf('fake') >= 0 ? 'Fake-IP' : (rawMode.indexOf('redir') >= 0 ? 'Redir-Host' : rawMode);
			var targetUrl = (L && typeof L.url === 'function')
				? L.url('admin', 'services', 'openclash', 'settings')
				: '/cgi-bin/luci/admin/services/openclash/settings';

			var banner = document.createElement('div');
			banner.id = 'aw-dns-oc-banner';
			banner.className = 'aw-dns-oc-banner';
			banner.setAttribute('role', 'status');

			var copy = document.createElement('div');
			copy.className = 'aw-dns-oc-copy';
			var title = document.createElement('div');
			title.className = 'aw-dns-oc-title';
			title.textContent = '当前 DNS 已由 OpenClash 接管（' + modeLabel + ' · 127.0.0.1#' + port + '）';
			var desc = document.createElement('div');
			desc.className = 'aw-dns-oc-desc';
			desc.textContent = 'OpenClash 开启 DNS 重定向时，dnsmasq 的上游转发、缓存大小与 resolv 文件会被自动覆写；请前往 OpenClash 调整 DNS，仅本地域名或静态主机映射可在此配置。';
			copy.appendChild(title);
			copy.appendChild(desc);

			var link = document.createElement('a');
			link.className = 'aw-dns-oc-link';
			link.href = targetUrl;
			link.textContent = '前往 OpenClash 设置';

			banner.appendChild(copy);
			banner.appendChild(link);
			mapEl.insertBefore(banner, dnsmasqEl);
		}).catch(function () {});
	},

	formatFirmwareShort: function (raw) {
		var txt = String(raw || '').replace(/\s+/g, ' ').trim();
		if (!txt) return '-';
		var head = txt.split(/\s+\/\s+/)[0] || txt;
		var shortVer = head
			.replace(/\s+r\d+-[0-9a-f]+.*$/i, '')
			.replace(/\s+\(HEAD detached[^)]*\).*$/i, '')
			.trim();
		return shortVer || head || txt;
	},

	/* Apple HIG Progressive Disclosure (K008 / D025) for /admin/status/overview System section */
	enhanceOverviewSystemCard: function () {
		if (typeof document === 'undefined' || !document.body || !document.getElementById) return;
		var page = (document.body.getAttribute && document.body.getAttribute('data-page')) || '';
		if (page !== 'admin-status-overview') return;
		var view = document.getElementById('view');
		if (!view || !view.children) return;

		var hasCls = function (el, cls) { return !!(el && el.classList && el.classList.contains(cls)); };
		var directKids = function (el, tagUpper) {
			var res = [];
			if (!el || !el.children) return res;
			for (var i = 0; i < el.children.length; i++) {
				var ch = el.children[i];
				if (!ch || !ch.tagName) continue;
				if (!tagUpper || ch.tagName.toUpperCase() === tagUpper) res.push(ch);
			}
			return res;
		};

		var sysSection = null;
		var sysContainer = null;
		var fallbackMatch = null;
		var secs = directKids(view, null);
		for (var sIdx = 0; sIdx < secs.length; sIdx++) {
			var sec = secs[sIdx];
			if (!hasCls(sec, 'cbi-section')) continue;
			if (sec.style && sec.style.display === 'none') continue;
			if (sec.querySelector && sec.querySelector('.cbi-progressbar, .ifacebox, .network-status-table, .leases, .assoclist')) continue;
			var nonTitleDiv = null;
			var secDivs = directKids(sec, 'DIV');
			for (var dIdx = 0; dIdx < secDivs.length; dIdx++) {
				if (!hasCls(secDivs[dIdx], 'cbi-title')) nonTitleDiv = secDivs[dIdx];
			}
			if (!nonTitleDiv) continue;
			var hasTbl = !!(nonTitleDiv.querySelector && nonTitleDiv.querySelector('table'));
			if (!hasTbl && !hasCls(nonTitleDiv, 'aw-sys-raw-host')) continue;
			if (!fallbackMatch) fallbackMatch = { sec: sec, container: nonTitleDiv };
			var titleEl = sec.querySelector ? sec.querySelector('.cbi-title h3') : null;
			var titleTxt = titleEl ? String(titleEl.textContent || '').trim() : '';
			var rowText = String(nonTitleDiv.textContent || '');
			if (/^(系统|System)$/i.test(titleTxt) || /固件版本|Firmware Version|主机名|Hostname/i.test(rowText)) {
				sysSection = sec;
				sysContainer = nonTitleDiv;
				break;
			}
		}
		if (!sysSection && fallbackMatch) {
			sysSection = fallbackMatch.sec;
			sysContainer = fallbackMatch.container;
		}
		if (!sysSection || !sysContainer) return;

		if (sysSection.dataset && sysSection.dataset.awSysBound === '1') {
			if (typeof sysSection._awSysSync === 'function') sysSection._awSysSync();
			return;
		}

		var self = this;
		var mk = function (tag, cls, txt) {
			var el = document.createElement(tag);
			if (cls) el.className = cls;
			if (txt != null) el.textContent = txt;
			return el;
		};

		var shell = mk('div', 'aw-sys-shell');
		var primaryDl = mk('dl', 'aw-sys-primary');
		var PRIMARY_KEYS = [
			{ key: 'hostname', defLabel: '主机名' },
			{ key: 'firmware', defLabel: '固件版本' },
			{ key: 'uptime', defLabel: '已运行时长' },
			{ key: 'load', defLabel: '平均负载' }
		];
		var primaryNodes = {};
		for (var p = 0; p < PRIMARY_KEYS.length; p++) {
			var pk = PRIMARY_KEYS[p];
			var stat = mk('div', 'aw-sys-stat');
			var dt = mk('dt', 'aw-sys-k', pk.defLabel);
			var dd = mk('dd', 'aw-sys-v', '-');
			stat.appendChild(dt);
			stat.appendChild(dd);
			primaryDl.appendChild(stat);
			primaryNodes[pk.key] = { dt: dt, dd: dd };
		}

		var moreBox = mk('div', 'aw-sys-more');
		var toggleBtn = mk('button', 'aw-sys-toggle');
		toggleBtn.type = 'button';
		toggleBtn.setAttribute('aria-expanded', 'false');
		toggleBtn.setAttribute('aria-controls', 'aw-sys-details');
		toggleBtn.innerHTML = '<svg class="aw-sys-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4.25 2.5L7.75 6l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="aw-sys-toggle-label">硬件与构建详情</span>';

		var liveStatus = mk('span', 'aw-sr-only', '');
		liveStatus.setAttribute('role', 'status');
		liveStatus.setAttribute('aria-live', 'polite');

		var detailsEl = mk('div', 'aw-sys-details');
		detailsEl.id = 'aw-sys-details';
		detailsEl.hidden = true;

		var detailsDl = mk('dl', 'aw-sys-details-grid');
		detailsEl.appendChild(detailsDl);

		var curRawFirmware = '';
		var copyTimer = null;
		var buildRow = mk('div', 'aw-sys-build-bar');
		buildRow.hidden = true;
		var buildDt = mk('span', 'aw-sys-dk', '完整构建');
		var buildDd = mk('div', 'aw-sys-dv aw-sys-build-wrap');
		var buildCode = mk('code', 'aw-sys-build-code', '');
		var copyBtn = mk('button', 'aw-sys-copy', '复制');
		copyBtn.type = 'button';
		copyBtn.setAttribute('aria-label', '复制完整固件构建版本');
		buildDd.appendChild(buildCode);
		buildDd.appendChild(copyBtn);
		buildRow.appendChild(buildDt);
		buildRow.appendChild(buildDd);
		detailsEl.appendChild(buildRow);

		var isOpen = false;
		toggleBtn.addEventListener('click', function () {
			isOpen = !isOpen;
			toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
			shell.classList.toggle('is-open', isOpen);
			detailsEl.hidden = !isOpen;
		});

		copyBtn.addEventListener('click', function () {
			if (!curRawFirmware) return;
			var markCopied = function () {
				copyBtn.textContent = '已复制';
				liveStatus.textContent = '已复制完整版本';
				if (copyTimer && typeof window !== 'undefined' && typeof window.clearTimeout === 'function') {
					window.clearTimeout(copyTimer);
				}
				if (typeof window !== 'undefined' && typeof window.setTimeout === 'function') {
					copyTimer = window.setTimeout(function () {
						copyBtn.textContent = '复制';
						copyTimer = null;
					}, 1800);
				}
			};
			var legacyCopy = function () {
				try {
					var ta = document.createElement('textarea');
					ta.value = curRawFirmware;
					ta.setAttribute('readonly', '');
					ta.style.position = 'fixed';
					ta.style.opacity = '0';
					document.body.appendChild(ta);
					if (typeof ta.select === 'function') ta.select();
					if (typeof document.execCommand === 'function') document.execCommand('copy');
					document.body.removeChild(ta);
					markCopied();
				} catch (e) {}
			};
			if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
				navigator.clipboard.writeText(curRawFirmware).then(markCopied).catch(legacyCopy);
			} else {
				legacyCopy();
			}
		});

		moreBox.appendChild(toggleBtn);
		moreBox.appendChild(liveStatus);
		moreBox.appendChild(detailsEl);
		shell.appendChild(primaryDl);
		shell.appendChild(moreBox);

		sysSection.insertBefore(shell, sysContainer);
		if (sysContainer.classList) sysContainer.classList.add('aw-sys-raw-host');

		var detailSig = '';
		var detailNodes = {};

		var classifyRow = function (label) {
			var k = String(label || '').replace(/\s+/g, ' ').trim();
			if (/^(主机名|hostname)$/i.test(k)) return 'hostname';
			if (/^(型号|model)$/i.test(k)) return 'model';
			if (/^(架构|architecture)$/i.test(k)) return 'arch';
			if (/^(目标平台|target platform)$/i.test(k)) return 'target';
			if (/^(固件版本|firmware version)$/i.test(k)) return 'firmware';
			if (/^(内核版本|kernel version)$/i.test(k)) return 'kernel';
			if (/^(本地时间|local time)$/i.test(k)) return 'localtime';
			if (/^(已运行时长|uptime)$/i.test(k)) return 'uptime';
			if (/^(平均负载|load average)$/i.test(k)) return 'load';
			return null;
		};

		var syncFromRaw = function () {
			var nativeHidden = !!(sysContainer.style && sysContainer.style.display === 'none');
			shell.hidden = nativeHidden;

			var trs = sysContainer.querySelectorAll ? sysContainer.querySelectorAll('tr') : [];
			if (!trs || !trs.length) return;

			var parsed = {};
			var extras = [];
			for (var r = 0; r < trs.length; r++) {
				var tds = directKids(trs[r], 'TD');
				if (tds.length < 2 && trs[r].querySelectorAll) tds = trs[r].querySelectorAll('td');
				if (!tds || tds.length < 2) continue;
				var rawLbl = String(tds[0].textContent || '').replace(/\s+/g, ' ').trim();
				var rawVal = String(tds[1].textContent || '').replace(/\s+/g, ' ').trim();
				if (!rawLbl && !rawVal) continue;
				var role = classifyRow(rawLbl);
				if (role && !parsed[role]) {
					parsed[role] = { label: rawLbl, value: rawVal };
				} else {
					extras.push({ key: 'extra:' + extras.length, label: rawLbl, value: rawVal });
				}
			}
			if (!Object.keys(parsed).length && !extras.length) return;

			for (var pIdx = 0; pIdx < PRIMARY_KEYS.length; pIdx++) {
				var roleKey = PRIMARY_KEYS[pIdx].key;
				var slot = primaryNodes[roleKey];
				var item = parsed[roleKey];
				if (!slot) continue;
				if (item && item.label && slot.dt.textContent !== item.label) {
					slot.dt.textContent = item.label;
				}
				if (roleKey === 'firmware') {
					curRawFirmware = item ? item.value : '';
					var shortFw = self.formatFirmwareShort(curRawFirmware);
					if (slot.dd.textContent !== shortFw) slot.dd.textContent = shortFw;
					if (curRawFirmware) slot.dd.setAttribute('title', curRawFirmware);
					else slot.dd.removeAttribute('title');
				} else {
					var vTxt = (item && item.value) ? item.value : '-';
					if (slot.dd.textContent !== vTxt) slot.dd.textContent = vTxt;
				}
			}

			var secRows = [];
			var SEC_ORDER = ['model', 'arch', 'target', 'kernel', 'localtime'];
			for (var o = 0; o < SEC_ORDER.length; o++) {
				var rk = SEC_ORDER[o];
				if (parsed[rk]) secRows.push({ key: rk, label: parsed[rk].label, value: parsed[rk].value });
			}
			for (var eIdx = 0; eIdx < extras.length; eIdx++) {
				secRows.push(extras[eIdx]);
			}

			var rawFw = curRawFirmware || '';
			var sig = secRows.map(function (it) { return it.key; }).join('|');
			if (sig !== detailSig) {
				detailSig = sig;
				detailNodes = {};
				detailsDl.innerHTML = '';
				for (var j = 0; j < secRows.length; j++) {
					var sr = secRows[j];
					var rowEl = mk('div', 'aw-sys-detail-row');
					var dtk = mk('dt', 'aw-sys-dk', sr.label);
					var ddv = mk('dd', 'aw-sys-dv', sr.value || '-');
					rowEl.appendChild(dtk);
					rowEl.appendChild(ddv);
					detailsDl.appendChild(rowEl);
					detailNodes[sr.key] = { dt: dtk, dd: ddv };
				}
			} else {
				for (var u = 0; u < secRows.length; u++) {
					var sr2 = secRows[u];
					var nodePair = detailNodes[sr2.key];
					if (!nodePair) continue;
					if (sr2.label && nodePair.dt.textContent !== sr2.label) nodePair.dt.textContent = sr2.label;
					var val2 = sr2.value || '-';
					if (nodePair.dd.textContent !== val2) nodePair.dd.textContent = val2;
				}
			}
			buildRow.hidden = !rawFw;
			if (rawFw && buildCode.textContent !== rawFw) {
				buildCode.textContent = rawFw;
			}
		};

		sysSection._awSysSync = syncFromRaw;
		if (sysSection.dataset) sysSection.dataset.awSysBound = '1';

		if (typeof MutationObserver === 'function') {
			var sysObs = new MutationObserver(syncFromRaw);
			sysObs.observe(sysContainer, { childList: true, attributes: true, attributeFilter: ['style'] });
			sysSection._awSysObserver = sysObs;
		}
		syncFromRaw();
	},

	// @menu begin action-policy
	/* Keep page-wide save controls in the full form's sticky containing block.
	 * Only local actions belong in the last section card. */
	// @menu end action-policy
	dockPageActions: function () {
		if (typeof document === 'undefined' || !document.getElementById || !document.querySelectorAll) return;
		var page = (document.body && document.body.getAttribute) ? (document.body.getAttribute('data-page') || '') : '';
		var hasCls = function (el, cls) { return !!(el && el.classList && el.classList.contains(cls)); };
		var kidsOf = function (el) { return (el && el.children) ? Array.prototype.slice.call(el.children) : []; };
		var isHiddenEl = function (el) {
			if (!el) return true;
			if (el.hidden) return true;
			if (el.style && el.style.display === 'none') return true;
			if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
				try {
					if (window.getComputedStyle(el).display === 'none') return true;
				} catch (e) {}
			}
			return false;
		};
		var prevVisibleEl = function (el) {
			if (!el || !el.parentNode || !el.parentNode.children) return null;
			var arr = Array.prototype.slice.call(el.parentNode.children);
			for (var i = arr.indexOf(el) - 1; i >= 0; i--) {
				var c = arr[i];
				if (!c || !c.tagName || c.tagName === 'SCRIPT' || c.tagName === 'STYLE') continue;
				if (isHiddenEl(c)) continue;
				return c;
			}
			return null;
		};
		var ancestorForm = function (el) {
			var cur = el ? el.parentNode : null;
			while (cur) {
				if (cur.tagName === 'FORM') return cur;
				cur = cur.parentNode;
			}
			return null;
		};

		var view = document.getElementById('view');
		if (view) {
			var viewKids = kidsOf(view);
			for (var i = 0; i < viewKids.length; i++) {
				var pa = viewKids[i];
				if (!hasCls(pa, 'cbi-page-actions')) continue;
				// @menu begin sticky-form
				if (pa.querySelector('.cbi-button-save, .cbi-button-apply')) continue;
				// @menu end sticky-form
				if (pa.dataset && pa.dataset.awDocked === '1') continue;
				var prev = prevVisibleEl(pa);
				if (!prev) continue;
				var target = null;
				if (hasCls(prev, 'cbi-map')) {
					var mapKids = kidsOf(prev);
					var isUnifiedMap = hasCls(prev, 'aw-map-tabbed-card') || mapKids.some(function (ch) {
						return (ch.tagName === 'UL' && hasCls(ch, 'cbi-tabmenu'))
							|| (ch.id === 'tabmenu' && hasCls(ch, 'aw-tabmenu-docked'));
					});
					if (isUnifiedMap) {
						target = prev;
					} else {
						for (var k = mapKids.length - 1; k >= 0; k--) {
							var sec = mapKids[k];
							if (!sec || !sec.tagName || sec.tagName === 'SCRIPT' || sec.tagName === 'STYLE') continue;
							if (sec.id === 'cbi-firewall-fwver' || isHiddenEl(sec)) continue;
							if (hasCls(sec, 'cbi-section')) {
								target = sec;
								break;
							}
						}
					}
				} else if (hasCls(prev, 'cbi-section') && prev.id !== 'cbi-firewall-fwver') {
					target = prev;
				} else if (prev.tagName === 'DIV') {
					var pk = kidsOf(prev);
					var isWrapperCard = pk.some(function (ch) {
						return hasCls(ch, 'cbi-section-node') || (ch.tagName === 'UL' && hasCls(ch, 'cbi-tabmenu'));
					});
					if (isWrapperCard) target = prev;
				}
				if (target && target !== pa) {
					target.appendChild(pa);
					if (pa.classList) pa.classList.add('aw-actions-docked');
					if (pa.dataset) pa.dataset.awDocked = '1';
				}
			}
			for (var mi = 0; mi < viewKids.length; mi++) {
				var mapEl = viewKids[mi];
				if (!hasCls(mapEl, 'cbi-map') || !hasCls(mapEl, 'aw-map-tabbed-card')) continue;
				var dockedList = mapEl.querySelectorAll('.cbi-page-actions');
				for (var di = 0; di < dockedList.length; di++) {
					var dpa = dockedList[di];
					if (dpa && hasCls(dpa, 'aw-actions-docked') && dpa.parentNode !== mapEl) {
						mapEl.appendChild(dpa);
						if (dpa.dataset) dpa.dataset.awDocked = '1';
					}
				}
			}
		}

		if (page.indexOf('admin-services-openclash') === 0) {
			var mc = document.getElementById('maincontent') || document.body;
			if (!mc) return;
			var tblSections = mc.querySelectorAll('#cbi-table-table');
			for (var j = 0; j < tblSections.length; j++) {
				var ocAct = tblSections[j];
				if (!ocAct || (ocAct.dataset && ocAct.dataset.awDocked === '1')) continue;
				if (!ocAct.querySelector('input[id$=".Commit"], input[id$=".Apply"]')) continue;
				// @menu begin sticky-proxy
				if (hasCls(ocAct.parentNode, 'cbi-map')) continue;
				// @menu end sticky-proxy
				var ocForm = ancestorForm(ocAct);
				if (!ocForm) continue;
				var scan = ocAct;
				var ocTarget = null;
				while ((scan = prevVisibleEl(scan)) !== null) {
					if (scan.id === 'cbi-table-table') continue;
					if (hasCls(scan, 'cbi-section') && ancestorForm(scan) === ocForm) {
						ocTarget = scan;
						break;
					}
				}
				if (ocTarget && ocTarget !== ocAct) {
					ocTarget.appendChild(ocAct);
					if (ocAct.classList) ocAct.classList.add('aw-oc-actions-docked');
					if (ocAct.dataset) ocAct.dataset.awDocked = '1';
				}
			}
		}
	},

	formatSubQuotaText: function (raw) {
		var s = String(raw || '').replace(/\s+/g, ' ').trim();
		if (!s) return s;
		s = s.replace(/(\d)\.0(?=\s*(?:[KMGTPE]?i?B|%|\/|$))/gi, '$1');
		s = s.replace(/^(\S+)\s+([KMGTPE]?i?B)\s*\/\s*(\S+)\s+\2\b/i, '$1 / $3 $2');
		s = s.replace(/\s*\(([^()]*%)\)\s*$/, ' · $1');
		return s;
	},

	formatSubExpireText: function (raw) {
		var s = String(raw || '').replace(/\s+/g, ' ').trim();
		if (!s) return s;
		s = s.replace(/(\d{4}-\d{2}-\d{2})\s+\d{1,2}:\d{2}(?::\d{2})?/g, '$1');
		s = s.replace(/\s*\(\s*剩余\s*(\d+)\s*天\s*\)/g, ' · 剩 $1 天');
		s = s.replace(/\s*\(\s*Remaining\s+(\d+)\s+days?\s*\)/gi, ' · $1d left');
		return s.replace(/^\s*·\s*/, '');
	},

	compactSubInfo: function (root) {
		var scope = root || (typeof document !== 'undefined' ? document : null);
		if (!scope) return;
		var bars = [];
		if (scope.classList && scope.classList.contains('progress_bar_bg')) {
			bars.push(scope);
		}
		if (scope.querySelectorAll) {
			var found = scope.querySelectorAll('.progress_bar_bg');
			for (var k = 0; k < found.length; k++) {
				if (found[k] && bars.indexOf(found[k]) < 0) bars.push(found[k]);
			}
		}
		for (var i = 0; i < bars.length; i++) {
			var pb = bars[i];
			if (!pb || !pb.querySelectorAll) continue;
			var shows = pb.querySelectorAll('.text_show');
			for (var j = 0; j < shows.length; j++) {
				var el = shows[j];
				if (!el) continue;
				var isExp = !!(el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('progress_bar_expire'));
				var next = isExp ? this.formatSubExpireText(el.textContent) : this.formatSubQuotaText(el.textContent);
				if (next && next !== el.textContent) el.textContent = next;
			}
		}
	},

	formatSubUrlMask: function (raw) {
		var lines = String(raw || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) {
			return l && l !== 'None' && l !== '无';
		});
		if (!lines.length) return '未配置订阅链接';
		// @menu begin subscription-address
		var u = lines[0];
		var masked = '';
		var m = u.match(/^([a-z][a-z0-9+.-]*:\/\/)([^\/?#\s]+)(.*)$/i);
		if (m) {
			var host = m[2];
			var rest = (m[3] || '').replace(/^\/+/, '');
			if (!rest) {
				masked = host;
			} else {
				var preQ = rest.split('?')[0].split('#')[0].replace(/\/+$/, '');
				var qPart = rest.indexOf('?') >= 0 ? rest.slice(rest.indexOf('?') + 1).split('#')[0] : '';
				var tailSrc = (/[a-z]/i.test(qPart) && /(?:^|&)(?:token|key|sub|url|s)=/i.test(qPart)) ? qPart : (preQ || rest);
				var cleanTail = tailSrc.replace(/[^A-Za-z0-9_-]+$/g, '') || tailSrc;
				var tail = cleanTail.length > 4 ? cleanTail.slice(-4) : cleanTail;
				masked = host + ' · ••••' + tail;
			}
		} else {
			masked = u.length <= 10 ? ('••••' + u.slice(-2)) : (u.slice(0, 6) + '••••' + u.slice(-4));
		}
		if (lines.length > 1) masked += ' (+' + (lines.length - 1) + ' 条)';
		return masked;
		// @menu end subscription-address
	},

	openSubscribeEditModal: function (editUrl, aliasTitle) {
		if (!editUrl || typeof document === 'undefined' || !window.AirworkUI || typeof window.AirworkUI.openModal !== 'function') {
			if (editUrl && typeof window !== 'undefined') window.location.href = editUrl;
			return null;
		}
		var sep = editUrl.indexOf('?') >= 0 ? '&' : '?';
		var modalUrl = editUrl + sep + 'awmodal=1';
		var wrap = document.createElement('div');
		wrap.className = 'aw-oc-edit-wrap';
		var loadEl = document.createElement('div');
		loadEl.className = 'aw-oc-edit-load';
		loadEl.textContent = '正在加载订阅编辑表单…';
		var frame = document.createElement('iframe');
		frame.className = 'aw-oc-edit-frame';
		frame.setAttribute('title', '编辑订阅配置');
		frame.style.display = 'none';
		wrap.appendChild(loadEl);
		wrap.appendChild(frame);

		var handledSave = false;
		var dlgCtx = window.AirworkUI.openModal({
			title: aliasTitle ? ('编辑订阅 · ' + aliasTitle) : '编辑订阅配置',
			subtitle: '保存后将自动提交配置并刷新订阅列表',
			size: 'lg',
			body: function (ctx) {
				if (ctx && ctx.dialog && ctx.dialog.classList) ctx.dialog.classList.add('aw-oc-edit-dialog');
				return wrap;
			}
		});

		frame.addEventListener('load', function () {
			loadEl.style.display = 'none';
			frame.style.display = 'block';
			try {
				var locPath = (frame.contentWindow && frame.contentWindow.location) ? frame.contentWindow.location.pathname : '';
				if (locPath && locPath.indexOf('config-subscribe-edit') < 0 && locPath.indexOf('config-subscribe') >= 0) {
					if (!handledSave) {
						handledSave = true;
						if (dlgCtx) dlgCtx.close('saved');
						if (window.AirworkUI && typeof window.AirworkUI.toast === 'function') window.AirworkUI.toast('订阅配置已保存', 'ok');
						setTimeout(function () { window.location.reload(); }, 220);
					}
					return;
				}
				var fdoc = frame.contentDocument;
				if (fdoc) {
					var backBtns = fdoc.querySelectorAll('input[id$=".Back"], input.cbi-button-reset');
					for (var bi = 0; bi < backBtns.length; bi++) {
						(function (bb) {
							if (bb.tagName === 'INPUT') bb.value = '取消';
							else bb.textContent = '取消';
							bb.addEventListener('click', function (ev) {
								ev.preventDefault();
								ev.stopPropagation();
								if (dlgCtx) dlgCtx.close('cancel');
							}, true);
						})(backBtns[bi]);
					}
					// @menu begin dialog-sizing
					var scH = (fdoc.documentElement && fdoc.documentElement.scrollHeight) ? fdoc.documentElement.scrollHeight : 460;
					var maxH = Math.round((window.innerHeight || 860) * 0.76);
					frame.style.height = Math.min(Math.max(scH + 16, 400), Math.max(400, maxH)) + 'px';
					// @menu end dialog-sizing
				}
			} catch (e) {}
		});
		frame.src = modalUrl;
		return dlgCtx;
	},

	enhanceOpenClashSubscribe: function (tbl) {
		if (!tbl || !tbl.querySelectorAll || typeof document === 'undefined') return;
		var self = this;
		var addrTds = tbl.querySelectorAll('td');
		for (var i = 0; i < addrTds.length; i++) {
			var td = addrTds[i];
			if (!td || !td.getAttribute || td.getAttribute('data-name') !== 'address') continue;
			var ta = td.querySelector ? td.querySelector('textarea') : null;
			if (!ta) continue;
			if (ta.classList) ta.classList.add('aw-oc-sub-raw');
			// @menu begin mask-source
			if (td.querySelector('.aw-oc-sub-mask')) {
				var existPill = td.querySelector('.aw-oc-sub-pill');
				var nextMask = self.formatSubUrlMask(ta.value);
				if (existPill && existPill.textContent !== nextMask) existPill.textContent = nextMask;
				continue;
			}
			var maskWrap = document.createElement('div');
			maskWrap.className = 'aw-oc-sub-mask';
			// @menu end mask-source
			var pill = document.createElement('span');
			pill.className = 'aw-oc-sub-pill';
			pill.textContent = self.formatSubUrlMask(ta.value);
			pill.setAttribute('title', '订阅链接已隐藏保护，点击右侧眼睛预览或点击编辑修改');
			var eyeBtn = document.createElement('button');
			eyeBtn.type = 'button';
			eyeBtn.className = 'aw-oc-sub-eye';
			eyeBtn.setAttribute('aria-label', '显示或隐藏订阅链接');
			eyeBtn.setAttribute('aria-pressed', 'false');
			eyeBtn.setAttribute('title', '显示 / 隐藏订阅链接');
			eyeBtn.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>';
			(function (cell, textareaEl, pillEl, btnEl) {
				// @menu begin mask-toggle
				btnEl.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopPropagation();
					var show = !cell.classList.contains('is-revealed');
					cell.classList.toggle('is-revealed', show);
					btnEl.setAttribute('aria-pressed', show ? 'true' : 'false');
				// @menu end mask-toggle
					pillEl.textContent = self.formatSubUrlMask(textareaEl.value);
				});
				textareaEl.addEventListener('input', function () {
					pillEl.textContent = self.formatSubUrlMask(textareaEl.value);
				});
			})(td, ta, pill, eyeBtn);
			maskWrap.appendChild(pill);
			maskWrap.appendChild(eyeBtn);
			if (ta.parentNode) ta.parentNode.insertBefore(maskWrap, ta);
		}
		var editBtns = tbl.querySelectorAll('.cbi-button-edit');
		for (var ei = 0; ei < editBtns.length; ei++) {
			var btn = editBtns[ei];
			if (!btn || (btn.dataset && btn.dataset.awSubEditBound === '1')) continue;
			var rawOnclick = btn.getAttribute ? (btn.getAttribute('onclick') || '') : '';
			var mUrl = rawOnclick.match(/['"]([^'"]*config-subscribe-edit[^'"]*)['"]/);
			if (!mUrl) continue;
			var editUrl = mUrl[1];
			var tr = btn.parentNode;
			while (tr && tr.tagName !== 'TR' && (!tr.classList || !tr.classList.contains('tr'))) tr = tr.parentNode;
			var aliasEl = null;
			if (tr && tr.querySelectorAll) {
				var tds = tr.querySelectorAll('td');
				for (var ni = 0; ni < tds.length; ni++) {
					if (tds[ni].getAttribute && tds[ni].getAttribute('data-name') === 'name' && tds[ni].getAttribute('data-widget') === 'dvalue') {
						aliasEl = tds[ni];
						break;
					}
				}
			}
			var aliasTxt = aliasEl ? (aliasEl.textContent || '').trim() : '';
			if (btn.dataset) {
				btn.dataset.awEditUrl = editUrl;
				btn.dataset.awSubEditBound = '1';
			}
			if (btn.removeAttribute) btn.removeAttribute('onclick');
			btn.onclick = null;
			(function (targetUrl, labelTxt) {
				btn.addEventListener('click', function (ev) {
					if (ev && (ev.ctrlKey || ev.metaKey || ev.shiftKey)) {
						if (typeof window !== 'undefined') window.location.href = targetUrl;
						return;
					}
					if (ev) {
						if (typeof ev.preventDefault === 'function') ev.preventDefault();
						if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
					}
					self.openSubscribeEditModal(targetUrl, labelTxt);
				});
			})(editUrl, aliasTxt);
		}
	},

	/* Align OpenClash CBI table headers cleanly with column semantics (center columns consistently; right-align cbi-section-actions) */
	enhanceOpenClashTables: function () {
		if (typeof document === 'undefined' || !document.getElementById || !document.querySelectorAll) return;
		var page = (document.body && document.body.getAttribute) ? (document.body.getAttribute('data-page') || '') : '';
		if (page.indexOf('admin-services-openclash') !== 0) return;
		var mc = document.getElementById('maincontent') || document.body;
		if (!mc || !mc.querySelectorAll) return;
		var self = this;
		var inSkipContainer = function (node) {
			var cur = node;
			while (cur) {
				if (cur.id === 'cbi-provider_file_manage') return true;
				if (cur.classList && cur.classList.contains('aw-oc-actions-docked')) return true;
				cur = cur.parentNode;
			}
			return false;
		};
		var tables = mc.querySelectorAll('table.cbi-section-table');
		for (var ti = 0; ti < tables.length; ti++) {
			var tbl = tables[ti];
			if (!tbl || inSkipContainer(tbl)) continue;
			this.compactSubInfo(tbl);
			if (page === 'admin-services-openclash-config-subscribe' || (tbl.querySelector && tbl.querySelector('.cbi-button-edit'))) {
				this.enhanceOpenClashSubscribe(tbl);
			}
			if (typeof MutationObserver !== 'undefined' && tbl.querySelector && tbl.querySelector('.sub_div') && tbl.dataset && tbl.dataset.awSubObs !== '1') {
				tbl.dataset.awSubObs = '1';
				(function (targetTbl) {
					var obs = new MutationObserver(function () { self.compactSubInfo(targetTbl); });
					obs.observe(targetTbl, { childList: true, subtree: true });
				})(tbl);
			}
			var titleTr = tbl.querySelector ? tbl.querySelector('tr.cbi-section-table-titles') : null;
			if (!titleTr || (titleTr.style && titleTr.style.display === 'none')) continue;
			var ths = titleTr.children ? Array.prototype.slice.call(titleTr.children) : [];
			if (!ths.length) continue;
			var rows = tbl.querySelectorAll('tr.cbi-section-table-row');
			var td0Row = rows.length ? rows[0] : null;
			for (var ci = 0; ci < ths.length; ci++) {
				var th = ths[ci];
				if (!th) continue;
				var td0 = (td0Row && td0Row.children) ? td0Row.children[ci] : null;
				var txt = (th.textContent || '').trim();
				var isActions = (th.classList && th.classList.contains('cbi-section-actions'))
					|| (td0 && td0.classList && td0.classList.contains('cbi-section-actions'));
				var colKey = '';
				if (isActions) colKey = 'actions';
				else if (txt === '序号') colKey = 'idx';
				else if (txt === '启用') colKey = 'enable';
				else if (txt === '服务器端口') colKey = 'port';
				else if (txt === '服务器类型') colKey = 'type';
				else if (txt.indexOf('禁用') === 0) colKey = 'noipv6';
				else if (txt === '排序') colKey = 'sort';
				else if (txt === '编辑') colKey = 'edit';
				else if (txt === '用户名' || txt === '密码') colKey = 'cred';
				if (colKey && th.setAttribute) th.setAttribute('data-aw-col', colKey);
				if (isActions) {
					if (th.classList) { th.classList.remove('left', 'center'); th.classList.add('right'); }
					for (var ra = 0; ra < rows.length; ra++) {
						var tdAct = rows[ra].children ? rows[ra].children[ci] : null;
						if (tdAct && tdAct.classList) { tdAct.classList.remove('left', 'center'); tdAct.classList.add('right'); }
					}
					continue;
				}
				if (th.classList) { th.classList.remove('left', 'right'); th.classList.add('center'); }
				for (var rc = 0; rc < rows.length; rc++) {
					var tdC = rows[rc].children ? rows[rc].children[ci] : null;
					if (tdC && tdC.classList) { tdC.classList.remove('left', 'right'); tdC.classList.add('center'); }
				}
			}
		}
	},

	/* Align headered LuCI data tables consistently (header aligns cleanly with cell contents across all columns) */
	enhanceDataTables: function () {
		if (typeof document === 'undefined' || !document.getElementById || !document.querySelectorAll) return;
		var page = (document.body && document.body.getAttribute) ? (document.body.getAttribute('data-page') || '') : '';
		if (page.indexOf('admin-services-openclash') === 0) return;
		var mc = document.getElementById('maincontent') || document.body;
		if (!mc || !mc.querySelectorAll) return;
		var tables = [];
		['table.table', '.table'].forEach(function (sel) {
			var found = mc.querySelectorAll(sel);
			for (var i = 0; i < found.length; i++) {
				if (found[i] && tables.indexOf(found[i]) < 0) tables.push(found[i]);
			}
		});
		for (var ti = 0; ti < tables.length; ti++) {
			var tbl = tables[ti];
			if (!tbl || !tbl.classList) continue;
			if (tbl.classList.contains('mud-tr-table') || tbl.classList.contains('mud-table') || tbl.classList.contains('aw-ts-table')) continue;
			var theadEl = tbl.querySelector ? tbl.querySelector('thead') : null;
			var titleTr = tbl.querySelector
				? (tbl.querySelector('.cbi-section-table-titles')
					|| tbl.querySelector('.table-titles')
					|| (theadEl && theadEl.querySelector ? theadEl.querySelector('tr') : null))
				: null;
			if (!titleTr || (titleTr.style && titleTr.style.display === 'none')) continue;
			var ths = titleTr.children ? Array.prototype.slice.call(titleTr.children) : [];
			if (ths.length < 2) continue;
			var rows = [];
			var rawRows = [];
			if (tbl.querySelectorAll) {
				['tr', '.tr'].forEach(function (sel) {
					var foundRows = tbl.querySelectorAll(sel);
					for (var j = 0; j < foundRows.length; j++) {
						if (foundRows[j] && rawRows.indexOf(foundRows[j]) < 0) rawRows.push(foundRows[j]);
					}
				});
			}
			for (var ri = 0; ri < rawRows.length; ri++) {
				var row = rawRows[ri];
				if (!row || row === titleTr) continue;
				if (row.classList && (row.classList.contains('table-titles') || row.classList.contains('cbi-section-table-titles') || row.classList.contains('placeholder'))) continue;
				if (!row.children || row.children.length !== ths.length) continue;
				rows.push(row);
			}
			var td0Row = rows.length ? rows[0] : null;
			for (var ci = 0; ci < ths.length; ci++) {
				var th = ths[ci];
				if (!th) continue;
				var td0 = (td0Row && td0Row.children) ? td0Row.children[ci] : null;
				var txt = (th.textContent || '').trim();
				var isActions = (th.classList && th.classList.contains('cbi-section-actions'))
					|| (td0 && td0.classList && td0.classList.contains('cbi-section-actions'));
				var hasRichMultiLine = false;
				for (var rcCheck = 0; rcCheck < rows.length && rcCheck < 5; rcCheck++) {
					var cCell = rows[rcCheck].children ? rows[rcCheck].children[ci] : null;
					if (cCell && cCell.querySelector && (cCell.querySelector('br') || cCell.querySelector('.zonebadge') || cCell.querySelector('.ifacebadge'))) {
						hasRichMultiLine = true;
						break;
					}
				}
				// @menu begin table-alignment
				var isLeftText = (txt === '命令' || txt === 'Command' || txt === '匹配规则' || txt === 'Match' || txt.indexOf('源区域') === 0 || hasRichMultiLine);
				// @menu end table-alignment
				var clsAlign = (isActions && txt === '') ? 'right' : (isLeftText ? 'left' : 'center');
				if (th.classList) {
					th.classList.remove('left', 'center', 'right');
					th.classList.add(clsAlign);
				}
				for (var rk = 0; rk < rows.length; rk++) {
					var tdC = rows[rk].children ? rows[rk].children[ci] : null;
					if (tdC && tdC.classList) {
						tdC.classList.remove('left', 'center', 'right');
						tdC.classList.add(clsAlign);
					}
				}
			}
		}
	},

	/* Apple HIG Bento Dashboard & Devices Card transformation for admin/services/tailscale */
	renderTailscaleDashboard: function (ssd) {
		if (!ssd || typeof document === 'undefined') return;
		if (ssd.firstElementChild && ssd.firstElementChild.classList && ssd.firstElementChild.classList.contains('aw-ts-stack')) return;
		var txtClean = function (s) { return String(s || '').replace(/\s+/g, ' ').trim(); };
		var extractLines = function (el) {
			if (!el) return [];
			var out = [];
			var buf = '';
			var kids = (el.childNodes && el.childNodes.length) ? el.childNodes : (el.children || []);
			for (var i = 0; i < kids.length; i++) {
				var ch = kids[i];
				if (!ch) continue;
				if (String(ch.tagName || '').toUpperCase() === 'BR') {
					var t = txtClean(buf);
					if (t) out.push(t);
					buf = '';
				} else {
					buf += (ch.textContent || '');
				}
			}
			var rest = txtClean(buf);
			if (rest) out.push(rest);
			return out;
		};
		var copyText = function (val, label) {
			if (!val) return;
			try {
				if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(val).catch(function () {});
				} else {
					var ta = document.createElement('textarea');
					ta.value = val;
					ta.style.position = 'fixed';
					ta.style.opacity = '0';
					document.body.appendChild(ta);
					ta.select();
					if (document.execCommand) document.execCommand('copy');
					if (ta.parentNode) ta.parentNode.removeChild(ta);
				}
				if (typeof window !== 'undefined' && window.AirworkUI && typeof window.AirworkUI.toast === 'function') {
					window.AirworkUI.toast('已复制 ' + label, 'ok');
				}
			} catch (e) {}
		};
		var COPY_SVG = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="5" width="8.5" height="8.5" rx="1.8"/><path d="M3 10.5H2.8A1.8 1.8 0 0 1 1 8.7V2.8A1.8 1.8 0 0 1 2.8 1h5.9A1.8 1.8 0 0 1 10.5 2.8V3"/></svg>';
		var mkPill = function (text, mod, withDot) {
			var p = document.createElement('span');
			p.className = 'aw-ts-pill aw-ts-pill--' + (mod || 'muted');
			if (withDot) {
				var d = document.createElement('span');
				d.className = 'aw-ts-dot';
				d.setAttribute('aria-hidden', 'true');
				p.appendChild(d);
			}
			var s = document.createElement('span');
			s.textContent = text;
			p.appendChild(s);
			return p;
		};
		var mkCardHead = function (title, sub, badges) {
			var head = document.createElement('div');
			head.className = 'aw-ts-head';
			var tw = document.createElement('div');
			tw.className = 'aw-ts-title-wrap';
			var h3 = document.createElement('h3');
			h3.className = 'aw-ts-title';
			h3.textContent = title;
			tw.appendChild(h3);
			if (sub) {
				var ps = document.createElement('p');
				ps.className = 'aw-ts-sub';
				ps.textContent = sub;
				tw.appendChild(ps);
			}
			head.appendChild(tw);
			if (badges && badges.length) {
				var bw = document.createElement('div');
				bw.className = 'aw-ts-badges';
				for (var bi = 0; bi < badges.length; bi++) bw.appendChild(badges[bi]);
				head.appendChild(bw);
			}
			return head;
		};

		var stack = document.createElement('div');
		stack.className = 'aw-ts-stack';

		var tables = ssd.querySelectorAll ? Array.prototype.slice.call(ssd.querySelectorAll('table')) : [];
		var statusTbl = null;
		var peerTbl = null;
		for (var ti = 0; ti < tables.length; ti++) {
			if (tables[ti].classList && tables[ti].classList.contains('cbi-table')) peerTbl = tables[ti];
			else if (!statusTbl) statusTbl = tables[ti];
		}

		var dl = (!statusTbl && ssd.querySelector) ? ssd.querySelector('dl') : null;
		if (!statusTbl) {
			var card0 = document.createElement('section');
			card0.className = 'aw-ts-card';
			var msgText = txtClean(ssd.textContent) || '正在获取 Tailscale 服务状态…';
			var mod0 = 'muted';
			var badge0 = '获取状态中';
			if (dl) {
				var dd = dl.querySelector ? dl.querySelector('dd') : null;
				var ddTxt = txtClean(dd ? dd.textContent : msgText);
				if (/未登录|LOGGED\s*OUT/i.test(ddTxt)) {
					mod0 = 'warn';
					badge0 = '未登录';
				} else if (/未安装|NOT\s*FOUND/i.test(ddTxt)) {
					mod0 = 'err';
					badge0 = '未安装';
				} else {
					mod0 = 'err';
					badge0 = '未运行';
				}
				msgText = ddTxt || badge0;
			}
			card0.appendChild(mkCardHead('Tailscale 服务概览', '实时节点状态与组网信息', [mkPill(badge0, mod0, true)]));
			var emp = document.createElement('div');
			emp.className = 'aw-ts-empty';
			var empMsg = document.createElement('div');
			empMsg.textContent = msgText;
			emp.appendChild(empMsg);
			if (badge0 === '未登录' && typeof window !== 'undefined') {
				var goAcc = document.createElement('button');
				goAcc.type = 'button';
				goAcc.className = 'aw-btn aw-btn--sm aw-btn--accent-soft aw-ts-goto-account';
				goAcc.textContent = '前往账户设置登录';
				goAcc.addEventListener('click', function () {
					if (typeof window._awTsSetTab === 'function') window._awTsSetTab('account');
				});
				emp.appendChild(goAcc);
			}
			card0.appendChild(emp);
			stack.appendChild(card0);
			while (ssd.firstChild) ssd.removeChild(ssd.firstChild);
			ssd.appendChild(stack);
			return;
		}

		var statusRows = statusTbl.querySelectorAll ? statusTbl.querySelectorAll('tr') : [];
		var lblCells = (statusRows[0] && statusRows[0].children) ? Array.prototype.slice.call(statusRows[0].children) : [];
		var valCells = (statusRows[1] && statusRows[1].children) ? Array.prototype.slice.call(statusRows[1].children) : [];
		var stateTxt = '正在运行';
		var tunTxt = '';
		var tiles = [];
		for (var ci = 0; ci < lblCells.length; ci++) {
			var lbl = txtClean(lblCells[ci].textContent);
			var val = valCells[ci] ? txtClean(valCells[ci].textContent) : '';
			if (!lbl) continue;
			if (ci === 0 || /服务状态|Service\s*Status/i.test(lbl)) {
				stateTxt = val || stateTxt;
			} else if (ci === 2 || /TUN/i.test(lbl)) {
				tunTxt = val;
			} else {
				var isMono = /IPv[46]|Tailnet/i.test(lbl);
				var canCopy = /IPv[46]|Tailnet/i.test(lbl) && val && val !== 'N/A' && val !== '-';
				tiles.push({ label: lbl, value: val || '—', mono: isMono, copy: canCopy });
			}
		}
		var ovBadges = [mkPill(stateTxt, 'ok', true)];
		if (tunTxt) {
			var tunEnabled = /启用|Enabled/i.test(tunTxt);
			ovBadges.push(mkPill('TUN · ' + tunTxt, tunEnabled ? 'info' : 'muted', false));
		}

		var mergedCard = document.createElement('section');
		mergedCard.className = 'aw-ts-card aw-ts-merged';

		var ovSec = document.createElement('div');
		ovSec.className = 'aw-ts-sec aw-ts-sec--overview';
		ovSec.appendChild(mkCardHead('Tailscale 服务概览', '网状组网运行状态、版本与虚拟网段身份（点击地址或域名可复制）', ovBadges));
		var kpiGrid = document.createElement('div');
		kpiGrid.className = 'aw-ts-kpis';
		for (var ki = 0; ki < tiles.length; ki++) {
			(function (item) {
				var tile = document.createElement(item.copy ? 'button' : 'div');
				if (item.copy) {
					tile.type = 'button';
					tile.setAttribute('aria-label', '复制 ' + item.label + ': ' + item.value);
					tile.addEventListener('click', function () { copyText(item.value, item.label); });
				}
				tile.className = 'aw-ts-tile';
				var topRow = document.createElement('span');
				topRow.className = 'aw-ts-tile-top';
				var lblEl = document.createElement('span');
				lblEl.textContent = item.label;
				topRow.appendChild(lblEl);
				if (item.copy) {
					var icoEl = document.createElement('span');
					icoEl.className = 'aw-ts-copy-ico';
					icoEl.innerHTML = COPY_SVG;
					topRow.appendChild(icoEl);
				}
				var valEl = document.createElement('span');
				valEl.className = 'aw-ts-tile-val' + (item.mono ? ' aw-ts-tile-val--mono' : '');
				valEl.textContent = item.value;
				tile.appendChild(topRow);
				tile.appendChild(valEl);
				kpiGrid.appendChild(tile);
			})(tiles[ki]);
		}
		ovSec.appendChild(kpiGrid);
		mergedCard.appendChild(ovSec);

		var divider = document.createElement('div');
		divider.className = 'aw-ts-divider';
		divider.setAttribute('role', 'separator');
		mergedCard.appendChild(divider);

		var peerSec = document.createElement('div');
		peerSec.className = 'aw-ts-sec aw-ts-sec--peers';
		var peerRows = [];
		var peerHdrs = ['状态', '主机名', 'Tailscale IP', '操作系统', '连接信息', '接收', '发送', '上次在线'];
		var onlineCount = 0;
		if (peerTbl && peerTbl.querySelectorAll) {
			var rawPeerTrs = peerTbl.querySelectorAll('tr');
			for (var pi = 0; pi < rawPeerTrs.length; pi++) {
				var ptr = rawPeerTrs[pi];
				if (!ptr || !ptr.children) continue;
				if (ptr.classList && ptr.classList.contains('cbi-table-header')) {
					var hTmp = [];
					for (var hi = 0; hi < ptr.children.length; hi++) hTmp.push(txtClean(ptr.children[hi].textContent));
					if (hTmp.length >= 4) peerHdrs = hTmp;
					continue;
				}
				var pCells = Array.prototype.slice.call(ptr.children);
				if (pCells.length < 4) continue;
				var dotEl = pCells[0].querySelector ? pCells[0].querySelector('span') : pCells[0];
				var dotTitle = dotEl && dotEl.getAttribute ? (dotEl.getAttribute('title') || '') : '';
				var dotTxt = txtClean(pCells[0].textContent);
				var isOnline = /在线|Online/i.test(dotTitle) || dotTxt === '●';
				var isExit = /Exit/i.test(dotTitle) || !!(dotEl && dotEl.style && dotEl.style.color === 'blue');
				if (isOnline) onlineCount++;
				var hostRaw = txtClean(pCells[1].textContent);
				var hasExOpt = /\(ExNode\)/i.test(hostRaw);
				var hostName = hostRaw.replace(/\s*\(ExNode\)\s*/gi, '').trim() || '—';
				var ipList = extractLines(pCells[2]);
				var osRaw = txtClean(pCells[3].textContent);
				var osFmt = osRaw;
				if (/^windows$/i.test(osRaw)) osFmt = 'Windows';
				else if (/^linux$/i.test(osRaw)) osFmt = 'Linux';
				else if (/^darwin|macos$/i.test(osRaw)) osFmt = 'macOS';
				else if (/^ios$/i.test(osRaw)) osFmt = 'iOS';
				else if (/^android$/i.test(osRaw)) osFmt = 'Android';
				var connTxt = txtClean(pCells[4] ? pCells[4].textContent : '');
				var rxTxt = txtClean(pCells[5] ? pCells[5].textContent : '');
				var txTxt = txtClean(pCells[6] ? pCells[6].textContent : '');
				var seenTxt = txtClean(pCells[7] ? pCells[7].textContent : '');
				peerRows.push({
					isOnline: isOnline,
					isExit: isExit,
					hostName: hostName,
					hasExOpt: hasExOpt,
					ips: ipList.length ? ipList : ['—'],
					os: osFmt || '—',
					conn: (connTxt && connTxt !== '-') ? connTxt : '—',
					rx: (rxTxt && rxTxt !== '-') ? rxTxt : '—',
					tx: (txTxt && txTxt !== '-') ? txTxt : '—',
					seen: seenTxt || '—'
				});
			}
		}

		var peerBadgeTxt = peerRows.length ? (onlineCount + ' / ' + peerRows.length + ' 在线') : '0 台设备';
		peerSec.appendChild(mkCardHead('网络设备', '同一 Tailnet 内已授权接入的对等节点', [mkPill(peerBadgeTxt, onlineCount > 0 ? 'info' : 'muted', onlineCount > 0)]));

		if (!peerRows.length) {
			var noPeer = document.createElement('div');
			noPeer.className = 'aw-ts-empty';
			noPeer.textContent = '当前未发现网络设备。';
			peerSec.appendChild(noPeer);
		} else {
			var tblBox = document.createElement('div');
			tblBox.className = 'aw-ts-table-box';
			tblBox.setAttribute('tabindex', '0');
			tblBox.setAttribute('role', 'region');
			tblBox.setAttribute('aria-label', 'Tailscale 网络设备列表');
			var tbl = document.createElement('table');
			tbl.className = 'aw-ts-table';
			var thead = document.createElement('thead');
			var htr = document.createElement('tr');
			for (var hi2 = 0; hi2 < peerHdrs.length; hi2++) {
				var th = document.createElement('th');
				var alignCls = (hi2 === 1 || hi2 === 2) ? 'left' : 'center';
				th.className = alignCls;
				th.textContent = peerHdrs[hi2];
				htr.appendChild(th);
			}
			thead.appendChild(htr);
			tbl.appendChild(thead);

			var tbody = document.createElement('tbody');
			for (var ri = 0; ri < peerRows.length; ri++) {
				var pr = peerRows[ri];
				var btr = document.createElement('tr');
				// 0: Status
				var td0 = document.createElement('td');
				td0.className = 'center';
				td0.appendChild(mkPill(pr.isOnline ? (pr.isExit ? '出口在线' : '在线') : '离线', pr.isOnline ? (pr.isExit ? 'info' : 'ok') : 'muted', true));
				btr.appendChild(td0);
				// 1: Hostname
				var td1 = document.createElement('td');
				td1.className = 'left';
				var hWrap = document.createElement('span');
				hWrap.className = 'aw-ts-host';
				var hName = document.createElement('span');
				hName.textContent = pr.hostName;
				hWrap.appendChild(hName);
				if (pr.hasExOpt) hWrap.appendChild(mkPill('出口节点', 'info', false));
				td1.appendChild(hWrap);
				btr.appendChild(td1);
				// 2: IPs
				var td2 = document.createElement('td');
				td2.className = 'left';
				var ipWrap = document.createElement('div');
				ipWrap.className = 'aw-ts-ips';
				for (var ii = 0; ii < pr.ips.length; ii++) {
					var ipEl = document.createElement('span');
					ipEl.className = ii === 0 ? 'aw-ts-ip4' : 'aw-ts-ip6';
					ipEl.textContent = pr.ips[ii];
					ipWrap.appendChild(ipEl);
				}
				td2.appendChild(ipWrap);
				btr.appendChild(td2);
				// 3..7: OS, Connection, RX, TX, Last Seen
				var scalars = [pr.os, pr.conn, pr.rx, pr.tx, pr.seen];
				for (var si = 0; si < scalars.length; si++) {
					var tdS = document.createElement('td');
					tdS.className = 'center';
					tdS.textContent = scalars[si];
					btr.appendChild(tdS);
				}
				tbody.appendChild(btr);
			}
			tbl.appendChild(tbody);
			tblBox.appendChild(tbl);
			peerSec.appendChild(tblBox);
		}
		mergedCard.appendChild(peerSec);
		stack.appendChild(mergedCard);

		while (ssd.firstChild) ssd.removeChild(ssd.firstChild);
		ssd.appendChild(stack);
	},

	enhanceTailscalePage: function () {
		if (typeof document === 'undefined' || !document.getElementById) return;
		var page = (document.body && document.body.getAttribute) ? (document.body.getAttribute('data-page') || '') : '';
		if (page !== 'admin-services-tailscale') return;
		var self = this;

		var TS_TABS = [
			{ key: 'status',  label: '服务状态', hash: '#status' },
			{ key: 'general', label: '常规设置', hash: '#general' },
			{ key: 'account', label: '账户设置', hash: '#account' }
		];
		var readHashTab = function () {
			var h = (typeof window !== 'undefined' && window.location && window.location.hash) ? window.location.hash.replace(/^#/, '') : '';
			return (h === 'general' || h === 'account' || h === 'status') ? h : 'status';
		};
		var syncTailscaleTab = function (key, updateHash) {
			if (key !== 'status' && key !== 'general' && key !== 'account') key = 'status';
			if (document.body && document.body.setAttribute) {
				document.body.setAttribute('data-aw-ts-tab', key);
			}
			if (updateHash && typeof window !== 'undefined' && window.history && typeof window.history.replaceState === 'function') {
				try {
					var url = (window.location.pathname || '') + (window.location.search || '') + '#' + key;
					if (window.location.hash !== ('#' + key)) window.history.replaceState(null, '', url);
				} catch (e) {}
			}
			var subhub = document.getElementById('aw-subhub');
			var activeLabel = '服务状态';
			// @menu begin service-title
			if (subhub) {
				var links = subhub.querySelectorAll ? subhub.querySelectorAll('.aw-subhub-link[data-ts-tab]') : [];
				for (var i = 0; i < links.length; i++) {
					var isAct = links[i].getAttribute('data-ts-tab') === key;
					if (links[i].classList) links[i].classList.toggle('is-active', isAct);
					if (isAct) {
						links[i].setAttribute('aria-current', 'page');
						activeLabel = links[i].textContent || activeLabel;
					} else if (links[i].removeAttribute) {
						links[i].removeAttribute('aria-current');
					}
				}
			}
			var crumbCur = document.querySelector('#aw-breadcrumb .aw-crumb-cur');
			if (crumbCur) crumbCur.textContent = 'Tailscale · ' + activeLabel;
			var ph = document.getElementById('aw-page-heading');
			if (ph) ph.textContent = 'Tailscale · ' + activeLabel;
			// @menu end service-title

			if (key === 'general' || key === 'account') {
				var settingsNode = document.getElementById('cbi-tailscale-settings');
				if (settingsNode) {
					var settingsWrap = settingsNode.parentNode || settingsNode;
					var li = settingsWrap.querySelector ? settingsWrap.querySelector('ul.cbi-tabmenu > li[data-tab="' + key + '"]') : null;
					var lnk = li && li.querySelector ? li.querySelector('a') : null;
					var already = li && li.classList && li.classList.contains('cbi-tab-active');
					if (lnk && !already && typeof lnk.click === 'function') {
						lnk.click();
					}
					var panes = settingsNode.querySelectorAll ? settingsNode.querySelectorAll('[data-tab]') : [];
					for (var pi = 0; pi < panes.length; pi++) {
						var pn = panes[pi];
						if (!pn || !pn.tagName || pn.tagName === 'LI') continue;
						pn.setAttribute('data-tab-active', pn.getAttribute('data-tab') === key ? 'true' : 'false');
					}
				}
				if (typeof window !== 'undefined' && window.AirworkUI && typeof window.AirworkUI.enhanceDropdowns === 'function') {
					var doEnh = function () { window.AirworkUI.enhanceDropdowns(document); };
					if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(doEnh);
					else doEnh();
				}
			}
		};

		var subhub = document.getElementById('aw-subhub');
		if (subhub) {
			var existingLinks = subhub.querySelectorAll ? subhub.querySelectorAll('.aw-subhub-link[data-ts-tab]') : [];
			if (existingLinks.length !== TS_TABS.length) {
				subhub.innerHTML = '';
				for (var ti = 0; ti < TS_TABS.length; ti++) {
					(function (tab) {
						var a = document.createElement('a');
						a.className = 'aw-subhub-link';
						a.href = tab.hash;
						a.setAttribute('data-ts-tab', tab.key);
						a.textContent = tab.label;
						a.addEventListener('click', function (ev) {
							if (ev && ev.preventDefault) ev.preventDefault();
							syncTailscaleTab(tab.key, true);
						});
						subhub.appendChild(a);
					})(TS_TABS[ti]);
				}
				subhub.style.display = 'flex';
			}
		}
		if (typeof window !== 'undefined') {
			window._awTsSetTab = function (k) { syncTailscaleTab(k, true); };
			if (!window._awTsHashBound && typeof window.addEventListener === 'function') {
				window._awTsHashBound = true;
				window.addEventListener('hashchange', function () {
					if ((document.body && document.body.getAttribute('data-page')) === 'admin-services-tailscale') {
						syncTailscaleTab(readHashTab(), false);
					}
				});
			}
		}
		syncTailscaleTab(readHashTab(), false);

		var ssd = document.getElementById('service_status_display');
		if (!ssd) return;
		this.renderTailscaleDashboard(ssd);
		if (typeof MutationObserver !== 'undefined' && ssd.dataset && ssd.dataset.awTsObs !== '1') {
			ssd.dataset.awTsObs = '1';
			var inTs = false;
			var tsObs = new MutationObserver(function () {
				if (inTs) return;
				inTs = true;
				try {
					self.renderTailscaleDashboard(ssd);
					if (typeof tsObs.takeRecords === 'function') tsObs.takeRecords();
				} finally {
					inTs = false;
				}
			});
			tsObs.observe(ssd, { childList: true, subtree: true });
		}
	},

	/* Structured Apple HIG Workbench for admin/status/nftables (table pills, filter, category groups, accordions, smart jumps) */
	enhanceNftablesWorkbench: function () {
		if (typeof document === 'undefined' || !document.getElementById) return;
		var page = (document.body && document.body.getAttribute) ? (document.body.getAttribute('data-page') || '') : '';
		if (page !== 'admin-status-nftables') return;
		var view = document.getElementById('view');
		if (!view || (view.dataset && view.dataset.awNftDone === '1')) return;
		var rawTables = Array.prototype.slice.call(view.querySelectorAll('.nft-table'));
		if (!rawTables.length) return;
		if (view.dataset) view.dataset.awNftDone = '1';

		var classifyChain = function (name, hookText) {
			var n = String(name || '').toLowerCase();
			var h = String(hookText || '').toLowerCase();
			if (/input|output|ingress|egress/.test(n) || /hook:\s*(input|output|ingress)/.test(h)) return 'input';
			if (/forward/.test(n) || /hook:\s*forward/.test(h)) {
				if (!/nat|masq|redir/.test(n)) return 'forward';
			}
			if (/nat|masq|redir|prerouting|postrouting|tproxy|proxy|openclash|bypass|dns/.test(n) || /type nat|hook:\s*(prerouting|postrouting)/.test(h)) return 'nat';
			// @menu begin firewall-category
			if (/mangle|raw|helper|synflood|reject|drop|accept|trace|mark|qos|flow/.test(n)) return 'helper';
			// @menu end firewall-category
			return 'other';
		};
		var GROUP_META = {
			input:  { title: '入口与本机控制', order: 1 },
			forward:{ title: '转发与区域策略', order: 2 },
			nat:    { title: 'NAT、路由与重定向', order: 3 },
			helper: { title: '辅助、标记与防护', order: 4 },
			other:  { title: '其他规则链', order: 5 }
		};

		var tables = [];
		var chainIndex = [];
		var uidCounter = 0;

		rawTables.forEach(function (tblEl, tIdx) {
			var headerSec = tblEl.querySelector(':scope > .cbi-section');
			var h3 = headerSec ? headerSec.querySelector('h3') : null;
			var rawTitle = h3 ? String(h3.textContent || '').trim() : ('Table ' + (tIdx + 1));
			var nameMatch = rawTitle.match(/"([^"]+)"/);
			var tblName = nameMatch ? nameMatch[1] : ('table-' + tIdx);
			var family = 'inet';
			if (/IPv4\/IPv6/i.test(rawTitle)) family = 'inet';
			else if (/IPv4/i.test(rawTitle)) family = 'ip';
			else if (/IPv6/i.test(rawTitle)) family = 'ip6';
			else if (/Bridge/i.test(rawTitle)) family = 'bridge';
			else if (/ARP/i.test(rawTitle)) family = 'arp';
			else if (/Device/i.test(rawTitle)) family = 'netdev';
			var label = family + ' ' + tblName;

			if (headerSec) headerSec.classList.add('aw-nft-table-head-hidden');
			var chainsWrap = tblEl.querySelector(':scope > .nft-chains');
			var chainNodes = chainsWrap ? Array.prototype.slice.call(chainsWrap.querySelectorAll(':scope > .nft-chain')) : [];
			var totalRules = 0;
			var items = [];

			chainNodes.forEach(function (chainEl) {
				var h4 = chainEl.querySelector(':scope > h4');
				var hookEl = chainEl.querySelector(':scope > .nft-chain-hook');
				var rulesTbl = chainEl.querySelector(':scope > table.nft-rules');
				var chainId = h4 ? (h4.id || '') : '';
				var chainName = chainId.indexOf('.') > 0 ? chainId.split('.').slice(1).join('.') : (h4 ? String(h4.textContent || '').trim() : '');
				var cm = h4 && String(h4.textContent || '').match(/"([^"]+)"/);
				if (cm) chainName = cm[1];

				var rows = rulesTbl ? Array.prototype.slice.call(rulesTbl.querySelectorAll('tr')) : [];
				var isEmpty = !rulesTbl || rows.length <= 1 || !!rulesTbl.querySelector('td[colspan]');
				var ruleCount = isEmpty ? 0 : Math.max(0, rows.length - 1);
				totalRules += ruleCount;

				var hookText = hookEl ? String(hookEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
				var cat = classifyChain(chainName, hookText);
				var hookBadgeTxt = '';
				var hm = hookText.match(/Hook:\s*([^(,]+)|挂钩[:：]\s*([^(,]+)/i);
				if (hm) hookBadgeTxt = (hm[1] || hm[2] || '').trim();

				var searchText = (chainName + ' ' + chainId + ' ' + hookText + ' ' + (rulesTbl ? String(rulesTbl.textContent || '') : '')).toLowerCase();

				chainEl.classList.remove('cbi-section');
				chainEl.classList.add('aw-nft-item');
				chainEl.dataset.awNftTable = label;
				chainEl.dataset.awNftCat = cat;
				chainEl.dataset.awNftEmpty = isEmpty ? '1' : '0';

				var bodyId = 'aw-nft-body-' + (++uidCounter);
				var headRow = document.createElement('div');
				headRow.className = 'aw-nft-item-head';

				var titleSpan = document.createElement('div');
				titleSpan.className = 'aw-nft-item-title';
				if (h4) {
					h4.classList.add('aw-nft-item-h4');
					titleSpan.appendChild(h4);
				} else {
					var fallbackH = document.createElement('h4');
					fallbackH.className = 'aw-nft-item-h4';
					fallbackH.textContent = chainName;
					titleSpan.appendChild(fallbackH);
				}
				var namePill = document.createElement('span');
				namePill.className = 'aw-nft-chain-name';
				namePill.textContent = chainName;
				titleSpan.appendChild(namePill);
				if (hookBadgeTxt) {
					var hkPill = document.createElement('span');
					hkPill.className = 'aw-nft-hook-pill';
					hkPill.textContent = hookBadgeTxt;
					titleSpan.appendChild(hkPill);
				}

				var metaRight = document.createElement('div');
				metaRight.className = 'aw-nft-item-meta';
				var cntPill = document.createElement('span');
				cntPill.className = 'aw-nft-count' + (isEmpty ? ' is-empty' : '');
				cntPill.textContent = isEmpty ? '空链' : (ruleCount + ' 条规则');
				metaRight.appendChild(cntPill);

				var toggleBtn = document.createElement('button');
				toggleBtn.type = 'button';
				toggleBtn.className = 'aw-nft-toggle';
				toggleBtn.setAttribute('aria-expanded', 'false');
				toggleBtn.setAttribute('aria-controls', bodyId);
				toggleBtn.setAttribute('aria-label', '展开或折叠 ' + chainName);
				toggleBtn.innerHTML = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
				metaRight.appendChild(toggleBtn);

				headRow.append(titleSpan, metaRight);

				var bodyWrap = document.createElement('div');
				bodyWrap.id = bodyId;
				bodyWrap.className = 'aw-nft-item-body';
				bodyWrap.hidden = true;
				if (hookEl) bodyWrap.appendChild(hookEl);
				if (rulesTbl) {
					if (!isEmpty) {
						var scrollWrap = document.createElement('div');
						scrollWrap.className = 'aw-obs-scroll';
						scrollWrap.setAttribute('tabindex', '0');
						scrollWrap.setAttribute('role', 'region');
						scrollWrap.appendChild(rulesTbl);
						bodyWrap.appendChild(scrollWrap);
					} else {
						bodyWrap.appendChild(rulesTbl);
					}
				}

				chainEl.innerHTML = '';
				chainEl.append(headRow, bodyWrap);

				var setOpen = function (open) {
					chainEl.classList.toggle('is-open', !!open);
					bodyWrap.hidden = !open;
					toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
				};
				headRow.addEventListener('click', function (ev) {
					if (ev.target && ev.target.tagName === 'A') return;
					setOpen(bodyWrap.hidden);
				});

				var rec = {
					tableIdx: tIdx,
					el: chainEl,
					id: chainId,
					name: chainName,
					cat: cat,
					isEmpty: isEmpty,
					ruleCount: ruleCount,
					searchText: searchText,
					setOpen: setOpen,
					isOpen: function () { return !bodyWrap.hidden; }
				};
				items.push(rec);
				chainIndex.push(rec);
			});

			// Organize chains cleanly into Apple Inset Grouped cards
			if (chainsWrap && items.length) {
				if (items.length >= 8) {
					var byCat = {};
					items.forEach(function (it) {
						if (!byCat[it.cat]) byCat[it.cat] = [];
						byCat[it.cat].push(it);
					});
					var catKeys = Object.keys(byCat).sort(function (a, b) {
						return (GROUP_META[a] ? GROUP_META[a].order : 9) - (GROUP_META[b] ? GROUP_META[b].order : 9);
					});
					chainsWrap.innerHTML = '';
					catKeys.forEach(function (ck) {
						var grp = document.createElement('section');
						grp.className = 'aw-nft-group';
						grp.dataset.awNftCat = ck;
						var gh = document.createElement('div');
						gh.className = 'aw-nft-group-head';
						var gt = document.createElement('span');
						gt.className = 'aw-nft-group-title';
						gt.textContent = GROUP_META[ck] ? GROUP_META[ck].title : ck;
						var gc = document.createElement('span');
						gc.className = 'aw-nft-group-cnt';
						gc.textContent = byCat[ck].length + ' 链';
						gh.append(gt, gc);
						var listBox = document.createElement('div');
						listBox.className = 'aw-nft-group-list';
						byCat[ck].forEach(function (it) { listBox.appendChild(it.el); });
						grp.append(gh, listBox);
						chainsWrap.appendChild(grp);
					});
				} else {
					var singleGrp = document.createElement('section');
					singleGrp.className = 'aw-nft-group';
					var listSingle = document.createElement('div');
					listSingle.className = 'aw-nft-group-list';
					items.forEach(function (it) { listSingle.appendChild(it.el); });
					singleGrp.appendChild(listSingle);
					chainsWrap.innerHTML = '';
					chainsWrap.appendChild(singleGrp);
				}
			}

			// Default expand only top 2 non-empty chains per table
			var opened = 0;
			items.forEach(function (it) {
				if (!it.isEmpty && opened < 2) {
					it.setOpen(true);
					opened++;
				}
			});

			tables.push({
				idx: tIdx,
				el: tblEl,
				label: label,
				name: tblName,
				chains: items,
				totalRules: totalRules
			});
		});

		var defaultIdx = 0;
		for (var ti = 0; ti < tables.length; ti++) {
			if (tables[ti].name === 'fw4') { defaultIdx = ti; break; }
		}
		if (tables[defaultIdx] && tables[defaultIdx].totalRules === 0) {
			for (var tj = 0; tj < tables.length; tj++) {
				if (tables[tj].totalRules > 0) { defaultIdx = tj; break; }
			}
		}

		var state = {
			activeTable: defaultIdx,
			cat: 'all',
			hideEmpty: true,
			query: ''
		};

		var bar = document.createElement('div');
		bar.className = 'aw-nft-bar';

		var tblRow = document.createElement('div');
		tblRow.className = 'aw-nft-tables';
		tblRow.setAttribute('role', 'tablist');
		tblRow.setAttribute('aria-label', 'nftables 规则表');
		var tblBtns = tables.map(function (t) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'aw-nft-tbl-btn';
			b.setAttribute('role', 'tab');
			var nameS = document.createElement('span');
			nameS.textContent = t.label;
			var metaS = document.createElement('span');
			metaS.className = 'aw-nft-tbl-badge';
			metaS.textContent = t.totalRules;
			b.append(nameS, metaS);
			b.onclick = function () {
				state.activeTable = t.idx;
				syncView();
			};
			tblRow.appendChild(b);
			return b;
		});

		var ctrlRow = document.createElement('div');
		ctrlRow.className = 'aw-nft-controls';
		var searchInput = document.createElement('input');
		searchInput.type = 'search';
		searchInput.id = 'aw-nft-search';
		searchInput.placeholder = '搜索链名、接口、端口或规则…';
		searchInput.setAttribute('aria-label', '搜索防火墙规则链');

		var catWrap = document.createElement('div');
		catWrap.className = 'aw-nft-cats';
		var CATS = [
			['all', '全部'],
			['input', '入口 Input'],
			['forward', '转发 Forward'],
			['nat', 'NAT / 跳转'],
			['helper', '辅助']
		];
		var catBtns = CATS.map(function (pair) {
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'aw-nft-cat-btn';
			b.setAttribute('data-cat', pair[0]);
			b.textContent = pair[1];
			b.onclick = function () {
				state.cat = pair[0];
				syncView();
			};
			catWrap.appendChild(b);
			return b;
		});

		var hideEmptyBtn = document.createElement('button');
		hideEmptyBtn.type = 'button';
		hideEmptyBtn.className = 'aw-nft-chip is-active';
		hideEmptyBtn.setAttribute('aria-pressed', 'true');
		hideEmptyBtn.textContent = '隐藏空链';
		hideEmptyBtn.onclick = function () {
			state.hideEmpty = !state.hideEmpty;
			syncView();
		};

		var toggleAllBtn = document.createElement('button');
		toggleAllBtn.type = 'button';
		toggleAllBtn.id = 'aw-nft-toggle-all';
		toggleAllBtn.className = 'aw-nft-chip';
		toggleAllBtn.textContent = '全部展开';
		toggleAllBtn.onclick = function () {
			var curTbl = tables[state.activeTable];
			if (!curTbl) return;
			var visibleItems = curTbl.chains.filter(function (c) { return !c.el.hidden; });
			var anyClosed = visibleItems.some(function (c) { return !c.isOpen(); });
			visibleItems.forEach(function (c) { c.setOpen(anyClosed); });
			syncToggleAllLabel();
		};

		ctrlRow.append(searchInput, catWrap, hideEmptyBtn, toggleAllBtn);
		bar.append(tblRow, ctrlRow);

		var emptyMsg = document.createElement('div');
		emptyMsg.className = 'aw-nft-empty mud-card';
		emptyMsg.hidden = true;
		emptyMsg.textContent = '当前筛选条件下暂无匹配的防火墙规则链。';

		var syncToggleAllLabel = function () {
			var curTbl = tables[state.activeTable];
			if (!curTbl) return;
			var vis = curTbl.chains.filter(function (c) { return !c.el.hidden; });
			var allOpen = vis.length > 0 && vis.every(function (c) { return c.isOpen(); });
			toggleAllBtn.textContent = allOpen ? '全部折叠' : '全部展开';
		};

		var syncView = function () {
			tables.forEach(function (t, i) {
				var isActive = i === state.activeTable;
				t.el.hidden = !isActive;
				tblBtns[i].classList.toggle('is-active', isActive);
				tblBtns[i].setAttribute('aria-selected', isActive ? 'true' : 'false');
			});
			catBtns.forEach(function (b) {
				var active = b.getAttribute('data-cat') === state.cat;
				b.classList.toggle('is-active', active);
				b.setAttribute('aria-pressed', active ? 'true' : 'false');
			});
			hideEmptyBtn.classList.toggle('is-active', state.hideEmpty);
			hideEmptyBtn.setAttribute('aria-pressed', state.hideEmpty ? 'true' : 'false');

			var curTbl = tables[state.activeTable];
			var q = state.query.trim().toLowerCase();
			var visibleCount = 0;
			if (curTbl) {
				curTbl.chains.forEach(function (c) {
					var catMatch = state.cat === 'all' || c.cat === state.cat || (state.cat === 'helper' && c.cat === 'other');
					var emptyMatch = !state.hideEmpty || !c.isEmpty;
					var qMatch = !q || c.searchText.indexOf(q) >= 0;
					var show = catMatch && emptyMatch && qMatch;
					c.el.hidden = !show;
					if (show) {
						visibleCount++;
						if (q) c.setOpen(true);
					}
				});
				var grps = curTbl.el.querySelectorAll('.aw-nft-group');
				for (var gi = 0; gi < grps.length; gi++) {
					var anyVis = false;
					var kids = grps[gi].querySelectorAll('.aw-nft-item');
					for (var ki = 0; ki < kids.length; ki++) {
						if (!kids[ki].hidden) { anyVis = true; break; }
					}
					grps[gi].hidden = !anyVis;
					var cntEl = grps[gi].querySelector('.aw-nft-group-cnt');
					if (cntEl) {
						var visK = 0;
						for (var kj = 0; kj < kids.length; kj++) if (!kids[kj].hidden) visK++;
						cntEl.textContent = visK + ' 链';
					}
				}
			}
			emptyMsg.hidden = visibleCount > 0;
			syncToggleAllLabel();
		};

		searchInput.addEventListener('input', function () {
			state.query = searchInput.value || '';
			syncView();
		});

		view.addEventListener('click', function (ev) {
			var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
			if (!a) return;
			var href = a.getAttribute('href') || '';
			if (href.length < 2) return;
			var targetId = href.slice(1);
			var rec = null;
			for (var ri = 0; ri < chainIndex.length; ri++) {
				if (chainIndex[ri].id === targetId) { rec = chainIndex[ri]; break; }
			}
			if (!rec) return;
			ev.preventDefault();
			state.activeTable = rec.tableIdx;
			if (rec.isEmpty) state.hideEmpty = false;
			if (state.cat !== 'all' && rec.cat !== state.cat) state.cat = 'all';
			if (state.query) { state.query = ''; searchInput.value = ''; }
			syncView();
			rec.setOpen(true);
			syncToggleAllLabel();
			if (typeof rec.el.scrollIntoView === 'function') {
				rec.el.scrollIntoView({ behavior: 'smooth', block: 'center' });
			}
			rec.el.classList.add('is-flash');
			window.setTimeout(function () { rec.el.classList.remove('is-flash'); }, 1600);
		});

		view.prepend(bar);
		view.appendChild(emptyMsg);
		syncView();
	},

	// @menu slot disclosures
	/* Targeted enhancements for native OpenWrt 25.12.6 log buttons, log toolbars & observational long tables */
	enhancePageWidgets: function () {
		var self = this;
		var page = document.body.getAttribute('data-page') || '';
		// @menu slot init-disclosures

		var enhanceLogWorkbench = function () {
			var box = document.getElementById('content_syslog');
			var logEl = document.getElementById('syslog');
			if (!box || !logEl || box.dataset.awLogEnhanced === '1') return;

			var clearInline = function (el) {
				if (el && el.style) el.style.marginBottom = '';
			};
			var makeHead = function (forId, labelText, invertEl, invertId) {
				var head = document.createElement('div');
				head.className = 'aw-log-field-head';
				var lbl = document.createElement('label');
				lbl.className = 'aw-log-label';
				if (forId) lbl.setAttribute('for', forId);
				lbl.textContent = labelText;
				head.appendChild(lbl);
				if (invertEl) {
					var neg = document.createElement('label');
					neg.className = 'aw-log-neg';
					if (invertId) neg.setAttribute('for', invertId);
					neg.appendChild(invertEl);
					var sp = document.createElement('span');
					sp.textContent = '排除';
					neg.appendChild(sp);
					head.appendChild(neg);
				}
				return head;
			};
			var makeField = function (forId, labelText, invertEl, invertId, ctrls, extraCtrlCls) {
				var field = document.createElement('div');
				field.className = 'aw-log-field';
				field.appendChild(makeHead(forId, labelText, invertEl, invertId));
				var ctrl = document.createElement('div');
				ctrl.className = 'aw-log-field-ctrl' + (extraCtrlCls ? ' ' + extraCtrlCls : '');
				for (var i = 0; i < ctrls.length; i++) {
					if (ctrls[i]) {
						clearInline(ctrls[i]);
						ctrl.appendChild(ctrls[i]);
					}
				}
				field.appendChild(ctrl);
				return field;
			};

			var fromTime = document.getElementById('logFromTime');
			var toTime = document.getElementById('logToTime');
			var sevSel = document.getElementById('logSeveritySelect');
			var textInp = document.getElementById('logTextFilter');
			var facSel = document.getElementById('logFacilitySelect');
			var maxRows = document.getElementById('logMaxRows');
			var downBtn = document.getElementById('scrollDownButton');
			var upBtn = document.getElementById('scrollUpButton');
			var isDmesg = !!(fromTime && toTime && sevSel && textInp);
			var isSyslog = !!(!isDmesg && facSel && sevSel && textInp);
			if (!isDmesg && !isSyslog) return;

			var toolbar = document.createElement('div');
			toolbar.className = 'aw-log-toolbar';
			var grid = document.createElement('div');
			grid.className = 'aw-log-grid ' + (isDmesg ? 'aw-log-grid--dmesg' : 'aw-log-grid--syslog');
			var meta = document.createElement('div');
			meta.className = 'aw-log-meta-bar';

			if (isDmesg) {
				var sep = document.createElement('span');
				sep.className = 'aw-log-sep';
				sep.textContent = '—';
				if (!textInp.getAttribute('placeholder')) textInp.setAttribute('placeholder', '输入关键词实时筛选…');
				grid.appendChild(makeField(
					'logFromTime', '时间范围 (秒)',
					document.getElementById('invertLogRangeTime'), 'invertLogRangeTime',
					[fromTime, sep, toTime], 'aw-log-range'
				));
				grid.appendChild(makeField(
					'logSeveritySelect', '日志级别（及以上）',
					document.getElementById('invertSeverity'), 'invertSeverity',
					[sevSel]
				));
				grid.appendChild(makeField(
					'logTextFilter', '关键词包含',
					document.getElementById('invertLogTextSearch'), 'invertLogTextSearch',
					[textInp]
				));

				var ascCb = document.getElementById('invertAscendingSort');
				if (ascCb) {
					var toggleLbl = document.createElement('label');
					toggleLbl.className = 'aw-log-toggle';
					toggleLbl.setAttribute('for', 'invertAscendingSort');
					toggleLbl.appendChild(ascCb);
					var ascText = document.createElement('span');
					ascText.textContent = '倒序显示（最新在顶部）';
					toggleLbl.appendChild(ascText);
					meta.appendChild(toggleLbl);
				}
			} else {
				if (!textInp.getAttribute('placeholder')) textInp.setAttribute('placeholder', '输入关键词实时筛选…');
				if (maxRows && !maxRows.getAttribute('placeholder')) maxRows.setAttribute('placeholder', '1000');
				grid.appendChild(makeField(
					'logFacilitySelect', '日志类型',
					document.getElementById('invertLogFacilitySearch'), 'invertLogFacilitySearch',
					[facSel]
				));
				grid.appendChild(makeField(
					'logSeveritySelect', '日志级别',
					document.getElementById('invertLogSeveritySearch'), 'invertLogSeveritySearch',
					[sevSel]
				));
				grid.appendChild(makeField(
					'logTextFilter', '关键词包含',
					document.getElementById('invertLogTextSearch'), 'invertLogTextSearch',
					[textInp]
				));
				if (maxRows) {
					grid.appendChild(makeField('logMaxRows', '最大行数', null, null, [maxRows]));
				}
				var descrEl = box.querySelector('.cbi-section-descr');
				var hint = document.createElement('span');
				hint.className = 'aw-log-hint';
				hint.textContent = (descrEl && descrEl.textContent && descrEl.textContent.trim())
					? descrEl.textContent.trim()
					: '实时轮询系统日志，勾选右上角「排除」可反向筛选';
				meta.appendChild(hint);
			}

			var actions = document.createElement('div');
			actions.className = 'aw-log-actions';
			if (downBtn) actions.appendChild(downBtn);
			meta.appendChild(actions);

			toolbar.appendChild(grid);
			toolbar.appendChild(meta);
			box.insertBefore(toolbar, logEl);

			var siblings = [];
			for (var n = box.firstElementChild; n && n !== logEl; n = n.nextElementSibling) {
				if (n !== toolbar) siblings.push(n);
			}
			for (var j = 0; j < siblings.length; j++) {
				if (siblings[j].tagName === 'DIV') siblings[j].remove();
			}

			if (upBtn && upBtn.parentElement && upBtn.parentElement !== box) {
				upBtn.parentElement.className = 'aw-log-foot';
				if (upBtn.parentElement.style) upBtn.parentElement.style.paddingBottom = '';
			}
			box.dataset.awLogEnhanced = '1';
		};

		var wireSyslogButtons = function () {
			var logEl = document.getElementById('syslog');
			if (!logEl) return;
			var downBtn = document.getElementById('scrollDownButton');
			var upBtn = document.getElementById('scrollUpButton');
			if (downBtn && !downBtn.dataset.awWired) {
				downBtn.dataset.awWired = '1';
				downBtn.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopImmediatePropagation();
					logEl.scrollTop = logEl.scrollHeight;
				}, true);
			}
			if (upBtn && !upBtn.dataset.awWired) {
				upBtn.dataset.awWired = '1';
				upBtn.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopImmediatePropagation();
					logEl.scrollTop = 0;
				}, true);
			}
		};

		// @menu begin table-scroll
		// LuCI rebuilds the leases and Wi-Fi tables on every poll. Keep the
		// user's position when a new table replaces the old scroll region.
		var scrollPositions = Object.create(null);
		var rememberScroll = function (tbl, wrap) {
			var key = tbl.id || (page === 'admin-status-overview' && tbl.className);
			if (!key) return;
			var saved = scrollPositions[key];
			if (saved) {
				wrap.scrollLeft = saved.left;
				wrap.scrollTop = saved.top;
			}
			wrap.addEventListener('scroll', function () {
				if (wrap.isConnected) scrollPositions[key] = { left: wrap.scrollLeft, top: wrap.scrollTop };
			}, { passive: true });
		};
		// @menu end table-scroll
		var wrapObsTables = function () {
			if (!OBS_TABLE_PAGES[page]) return;
			var root = document.getElementById('maincontent');
			if (!root) return;
			// Connections page targets ONLY #connections; DHCP targets ONLY pure read-only lease status tables
			// (never static-lease edit tables containing inputs/.cbi-dropdowns per S3).
			var selector = (page === 'admin-status-realtime-connections')
				? '#connections'
				: (page === 'admin-network-dhcp'
					? '#lease_status_table, #lease6_status_table, [data-tab="leases"] .table, [data-tab="leases"] table.table'
					: (page === 'admin-status-overview'
						? '#status_leases, #status_leases6, #wifi_assoclist_table, table.leases, table.leases6, table.assoclist, .table.leases, .table.leases6, .table.assoclist'
						: (page === 'admin-network-wireless'
							? '#wifi_assoclist_table, table.assoclist, .table.assoclist'
							: '.cbi-section > .table, .cbi-section > table.table, .cbi-section-node > .table, .cbi-section-node > table.table, #view > .table, #view > table.table')));
			var tables = root.querySelectorAll(selector);
			for (var i = 0; i < tables.length; i++) {
				var tbl = tables[i];
				if (tbl.parentNode && tbl.parentNode.classList && tbl.parentNode.classList.contains('aw-obs-scroll')) continue;
				if (!tbl.parentNode) continue;
				if (page === 'admin-network-dhcp' && tbl.querySelector && tbl.querySelector('input, select, textarea, .cbi-dropdown')) continue;
				var wrap = document.createElement('div');
				wrap.className = 'aw-obs-scroll';
				wrap.setAttribute('tabindex', '0');
				wrap.setAttribute('role', 'region');
				var sec = tbl.closest ? tbl.closest('.cbi-section, .cbi-value') : null;
				var h = sec ? sec.querySelector(':scope > h3, :scope > legend, :scope > .cbi-value-title') : null;
				var labelText = (h && h.textContent) ? String(h.textContent).replace(/\s+/g, ' ').trim() : '';
				wrap.setAttribute('aria-label', labelText ? (labelText + '（可横向滚动）') : '可横向滚动数据表');
				tbl.parentNode.insertBefore(wrap, tbl);
				wrap.appendChild(tbl);
				// @menu begin track-table
				rememberScroll(tbl, wrap);
				// @menu end track-table
			}
		};

		// @menu slot text-lists
		var runAll = function () {
			enhanceLogWorkbench();
			wireSyslogButtons();
			wrapObsTables();
			self.dockTabMenus();
			self.enhanceRealtimeHeader();
			self.dedupSectionHeadings();
			self.enhanceDnsOpenClashNotice();
			self.enhanceNftablesWorkbench();
			self.enhanceOverviewSystemCard();
			self.dockPageActions();
			self.enhanceOpenClashTables();
			self.enhanceDataTables();
			self.enhanceTailscalePage();
			// @menu slot init-text-lists
			if (typeof window !== 'undefined' && window.AirworkUI && typeof window.AirworkUI.enhanceDropdowns === 'function') {
				window.AirworkUI.enhanceDropdowns(document);
			}
		};
		runAll();
		if (typeof window !== 'undefined' && !window._awDropdownObserver && typeof MutationObserver === 'function' && document.body) {
			var pendingRoots = [];
			var rafScheduled = false;
			var dockPending = false;
			var inDockRun = false;
			var ddObs = null;
			var flushDropdownRoots = function () {
				rafScheduled = false;
				var batch = pendingRoots.splice(0, pendingRoots.length);
				if (window.AirworkUI && typeof window.AirworkUI.enhanceDropdowns === 'function') {
					for (var bi = 0; bi < batch.length; bi++) {
						var node = batch[bi];
						// @menu begin dropdown-widgets
						if (node && node.isConnected !== false) window.AirworkUI.enhanceDropdowns(node);
						// @menu end dropdown-widgets
					}
				}
				if (dockPending && !inDockRun) {
					dockPending = false;
					inDockRun = true;
					try {
						self.dockTabMenus();
						// @menu slot redock-widgets
						self.dockPageActions();
						if (ddObs && typeof ddObs.takeRecords === 'function') ddObs.takeRecords();
					} finally {
						inDockRun = false;
					}
				}
			};
			var nodeMightContainDropdown = function (n) {
				if (!n || n.nodeType !== 1) return false;
				var cls = n.classList;
				if (cls && (cls.contains('aw-hsel') || cls.contains('aw-hsel-menu') || cls.contains('mud-sim-hero') || cls.contains('mud-sim-pick'))) {
					return false;
				}
				var tag = n.tagName;
				if (tag === 'SVG' || tag === 'svg' || tag === 'CANVAS' || tag === 'STYLE' || tag === 'SCRIPT') return false;
				// @menu begin widget-selector
				if (tag === 'SELECT' || (cls && cls.contains('cbi-dropdown'))) return true;
				return typeof n.querySelector === 'function' && !!n.querySelector('select, .cbi-dropdown');
				// @menu end widget-selector
			};
			var nodeNeedsRedock = function (n, viewEl) {
				if (!viewEl || !n || n.nodeType !== 1) return false;
				if (!viewEl.contains(n) && n !== viewEl) return false;
				var cls = n.classList;
				if (n.id === 'tabmenu' || (cls && (cls.contains('cbi-map') || cls.contains('cbi-section') || cls.contains('cbi-page-actions') || cls.contains('cbi-tabmenu')))) {
					return true;
				}
				return typeof n.querySelector === 'function' && !!n.querySelector('#tabmenu, .cbi-map, .cbi-page-actions, .cbi-tabmenu');
			};
			ddObs = new MutationObserver(function (mutations) {
				if (inDockRun) return;
				var added = false;
				// @menu begin table-state
				var tableAdded = false;
				// @menu end table-state
				var viewEl = document.getElementById('view');
				for (var mi = 0; mi < mutations.length; mi++) {
					var m = mutations[mi];
					if (!m.addedNodes) continue;
					for (var ni = 0; ni < m.addedNodes.length; ni++) {
						var an = m.addedNodes[ni];
						// @menu begin table-redraw
						// Keep table handling active after the initial enhancement
						// observer stops, without rerunning unrelated view setup.
						if (OBS_TABLE_PAGES[page] && !tableAdded && an.nodeType === 1 &&
						    (an.matches('table, .table') || (an.childElementCount && an.querySelector('table, .table'))) &&
						    !an.closest('.aw-obs-scroll') && viewEl && viewEl.contains(an))
							tableAdded = true;
						// @menu end table-redraw
						if (nodeMightContainDropdown(an)) {
							pendingRoots.push(an);
							added = true;
						}
						if (nodeNeedsRedock(an, viewEl)) {
							dockPending = true;
							added = true;
						}
					}
				}
				// @menu begin wrap-tables
				if (tableAdded) wrapObsTables();
				// @menu end wrap-tables
				if (added && !rafScheduled) {
					rafScheduled = true;
					if (typeof window.requestAnimationFrame === 'function') {
						window.requestAnimationFrame(flushDropdownRoots);
					} else {
						window.setTimeout(flushDropdownRoots, 16);
					}
				}
			});
			ddObs.observe(document.body, { childList: true, subtree: true });
			window._awDropdownObserver = ddObs;
		}
		var needsObserver = page.indexOf('logs') >= 0
			|| page.indexOf('dmesg') >= 0
			|| page.indexOf('syslog') >= 0
			|| !!OBS_TABLE_PAGES[page]
			|| page === 'admin-status-nftables'
			|| page.indexOf('admin-services-openclash') === 0
			|| page.indexOf('admin-status-realtime') === 0
			|| page.indexOf('admin-network-firewall') === 0
			|| page.indexOf('admin-system-admin') === 0
			|| page === 'admin-system-package-manager'
			|| page === 'admin-system-system'
			|| page === 'admin-modem-sms'
			|| page === 'admin-modem-at'
			|| page === 'admin-modem-settings'
			|| page === 'admin-network-dns'
			|| page === 'admin-network-routes'
			|| page === 'admin-network-dhcp'
			|| page === 'admin-system-flash'
			|| page === 'admin-system-startup'
			|| !!document.getElementById('view');
		// Observe async LuCI view render once until widgets mount (auto-stops after 10s to stay zero-overhead)
		if (typeof MutationObserver === 'function' && needsObserver) {
			var mc = document.getElementById('maincontent');
			if (mc) {
				var inMutRun = false;
				var obs = new MutationObserver(function () {
					if (inMutRun) return;
					inMutRun = true;
					try {
						runAll();
						if (typeof obs.takeRecords === 'function') obs.takeRecords();
					} finally {
						inMutRun = false;
					}
				});
				obs.observe(mc, { childList: true, subtree: true });
				window.setTimeout(function () { obs.disconnect(); }, 10000);
			}
		}
	},

	renderCmdkResults: function (query) {
		var listEl = document.getElementById('aw-cmdk-list');
		var dlg = document.getElementById('aw-cmdk');
		var inp = document.getElementById('aw-cmdk-input');
		var statusEl = document.getElementById('aw-cmdk-status');
		if (!listEl) return;
		var q = String(query || '').trim().toLowerCase();
		var hits = this.cmdkItems.filter(function (it) {
			if (!q) return true;
			return (it.title + ' ' + it.groupLabel + ' ' + (it.keywords || '')).toLowerCase().indexOf(q) >= 0;
		}).slice(0, 14);

		listEl.innerHTML = '';
		if (!hits.length) {
			if (inp) {
				inp.removeAttribute('aria-activedescendant');
				inp.setAttribute('aria-expanded', 'false');
			}
			var emp = document.createElement('div');
			emp.className = 'aw-cmdk-empty';
			emp.textContent = '未找到匹配的页面或命令';
			listEl.appendChild(emp);
			if (statusEl) statusEl.textContent = '未找到匹配的页面或命令';
			return;
		}
		hits.forEach(function (it, idx) {
			var el = document.createElement(it.href ? 'a' : 'button');
			el.id = 'aw-cmdk-opt-' + idx;
			el.className = 'aw-cmdk-row' + (idx === 0 ? ' is-selected' : '');
			el.setAttribute('role', 'option');
			el.setAttribute('tabindex', '-1');
			el.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
			if (it.href) {
				el.href = it.href;
			} else {
				el.type = 'button';
				el.addEventListener('click', function () {
					if (it.theme && window.awSetTheme) window.awSetTheme(it.theme);
					// @menu slot palette-modal
					if (dlg && dlg.open) dlg.close();
				});
			}
			var t = document.createElement('span');
			t.className = 'aw-cmdk-title';
			t.textContent = it.title;
			var g = document.createElement('span');
			g.className = 'aw-cmdk-group';
			g.textContent = it.groupLabel;
			el.appendChild(t);
			el.appendChild(g);
			listEl.appendChild(el);
		});
		if (inp) {
			inp.setAttribute('aria-expanded', 'true');
			inp.setAttribute('aria-activedescendant', 'aw-cmdk-opt-0');
		}
		if (statusEl) statusEl.textContent = q ? ('找到 ' + hits.length + ' 项结果') : '';
	},

	moveCmdkSelection: function (delta) {
		var rows = Array.prototype.slice.call(document.querySelectorAll('#aw-cmdk-list .aw-cmdk-row'));
		var inp = document.getElementById('aw-cmdk-input');
		if (!rows.length) return;
		var cur = rows.findIndex(function (r) { return r.classList.contains('is-selected'); });
		var next = (cur + delta + rows.length) % rows.length;
		rows.forEach(function (r, i) {
			var sel = (i === next);
			r.classList.toggle('is-selected', sel);
			r.setAttribute('aria-selected', sel ? 'true' : 'false');
		});
		if (inp && rows[next].id) inp.setAttribute('aria-activedescendant', rows[next].id);
		rows[next].scrollIntoView({ block: 'nearest' });
	},

	// @menu begin telemetry
	/* Zero steady-state polling: paint from 30s session cache or single one-shot native network.interface.dump fetch,
	 * and accept passive updates via window 'aw:telemetry' events from active views. */
	initTelemetryPill: function () {
		var pill = document.getElementById('aw-live-pill');
		var textEl = document.getElementById('aw-live-pill-text');
		if (!pill || !textEl) return;

		var summarizeDump = function (res) {
			var ifaces = (res && Array.isArray(res.interface)) ? res.interface : null;
			if (!ifaces) return null;
			// A default route can belong to a repeater, a tunnel or a custom interface.
			// Link state alone does not prove that the Internet is reachable.
			var routed = [], named = [];
			var hasWan = false;
			ifaces.forEach(function (ifc) {
				if (!ifc || !ifc.interface) return;
				var nm = String(ifc.interface).toLowerCase();
				if (nm === 'loopback' || nm === 'lo') return;
				if (/^w?wan/.test(nm)) {
					hasWan = true;
					if (ifc.up) named.push(ifc);
				}
				if (ifc.up && Array.isArray(ifc.route) && ifc.route.some(function (route) {
					return route && (route.mask === 0 || route.mask === '0') &&
						(route.target === '0.0.0.0' || route.target === '::');
				})) routed.push(ifc);
			});
			var links = routed.length ? routed : named;
			return {
				ok: 1,
				hasWan: hasWan || routed.length > 0,
				wanUp: links.length > 0,
				upstream: links.some(function (x) { return !/^wan/i.test(x.interface); }),
				hasV4: links.some(function (x) { return Array.isArray(x['ipv4-address']) && x['ipv4-address'].length > 0; }),
				hasV6: links.some(function (x) { return Array.isArray(x['ipv6-address']) && x['ipv6-address'].length > 0; })
			};
		};

		var paint = function (snap) {
			var state = '';
			var label = IS_ZH ? 'OpenWrt 在线' : 'OpenWrt Online';
			if (snap && snap.label) {
				label = String(snap.label);
				if (snap.state === 'warn' || snap.state === 'info') state = snap.state;
			} else if (snap && snap.ok === 1) {
				if (snap.hasWan) {
					if (snap.wanUp) {
						var proto = (snap.hasV4 && snap.hasV6) ? 'IPv4/IPv6' : (snap.hasV6 ? 'IPv6' : (snap.hasV4 ? 'IPv4' : ''));
						label = snap.upstream ? (IS_ZH ? '上游已连接' : 'Uplink Connected') : (IS_ZH ? 'WAN 在线' : 'WAN Online');
						if (proto) label += ' · ' + proto;
					} else {
						label = IS_ZH ? 'WAN 未连接' : 'WAN Offline';
						state = 'warn';
					}
				} else if (snap.anyUp) {
					label = IS_ZH ? '网络就绪' : 'Network Ready';
				}
			}
			pill.className = 'aw-live-pill' + (state ? ' is-' + state : '');
			textEl.textContent = label;
			return { label: label, state: state };
		};

		var cacheKey = 'airwork.telemetry';
		var updated = false;
		var publish = function (snap) {
			// Cache only the visible status, never the dump or arbitrary event fields.
			var visible = paint(snap);
			try {
				sessionStorage.setItem(cacheKey, JSON.stringify({
					v: 2, zh: IS_ZH, at: Date.now(), snap: visible
				}));
			} catch (e) {}
		};
		window.addEventListener('aw:telemetry', function (ev) {
			if (!ev || !ev.detail) return;
			updated = true;
			publish(ev.detail);
		});

		try {
			var cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
			if (cached && cached.v === 2 && cached.zh === IS_ZH && cached.at && (Date.now() - cached.at) < 30000 && cached.snap) {
				paint(cached.snap);
				return;
			}
		} catch (e) {}

		// One-shot initial status read (zero recurring setInterval!)
		window.setTimeout(function () {
			if (typeof document !== 'undefined' && document.hidden) return;
			if (updated || !callNetIfaceDump) return;
			Promise.resolve(callNetIfaceDump()).then(function (res) {
				var snap = summarizeDump(res);
				if (!updated && snap) publish(snap);
			}).catch(function () {});
		}, 450);
	}
	// @menu end telemetry
});
