// @menu begin routes
/* ==========================================================================
 * F50 Pro XiaoPangXie v3 Navigation, 12-Module IA, Sub-Hub & Page Enhancer
 * - Strictly driven by live LuCI menu tree (zero hardcoded dead links!)
 * - 12 cohesive primary modules across 4 domains + dynamic "远程与服务" fallback
 * - Dedicated L2 .f50-subhub (auto-hides on single item / standalone modules)
 * - L3 #tabmenu scoped to local sub-views (realtime/*, system/admin/*)
 * - Flattens status/logs/{syslog,dmesg} directly into "监控与诊断" sub-hub
 * - Hardware-aware: hides battery on batteryless F50 Pro; hands system/leds
 *   visibility cleanly between keys-led installed vs hot-unplugged states
 * - Wires #scrollDownButton/#scrollUpButton directly to #syslog.scrollTop
 * - Wraps observational long tables in .f50-obs-scroll preserving DOM node identity
 * - Zero steady-state background RPC polling from theme shell!
 * ========================================================================== */

var DOMAIN_DEFS = [
	{ key: 'overview', label: '总览与排障' },
	{ key: 'cellular', label: 'SIM 与通信' },
	{ key: 'network',  label: '网络与代理' },
	{ key: 'system',   label: '设备与运维' }
];

var MODULE_DEFS = [
	// Domain 1: 总览与排障
	{
		id: 'overview', domain: 'overview', label: '总览', icon: 'overview', rail: true,
		routes: [
			{ rel: 'home',            label: '运行看板', aliases: 'dashboard 看板 首页 sim 5g' },
			{ rel: 'status/overview', label: '系统概览', aliases: 'overview 概览 内存 存储 dhcp' }
		]
	},
	{
		id: 'monitor', domain: 'overview', label: '监控与诊断', icon: 'chart', rail: true,
		routes: [
			{ rel: 'status/realtime',     label: '实时图表', aliases: 'realtime 负载 带宽 无线 连接 graph' },
			{ rel: 'status/logs/syslog',  label: '系统日志', aliases: 'syslog 日志 log' },
			{ rel: 'status/logs/dmesg',   label: '内核日志', aliases: 'dmesg kernel 内核' },
			{ rel: 'status/processes',    label: '进程',     aliases: 'processes ps 进程' },
			{ rel: 'status/routesj',      label: '路由状态', aliases: 'routes 路由表' },
			{ rel: 'status/routes',       label: '路由状态', aliases: 'routes 路由表' },
			{ rel: 'status/nftables',     label: '防火墙状态', aliases: 'nftables 防火墙状态' },
			{ rel: 'status/iptables',     label: '防火墙状态', aliases: 'iptables 防火墙状态' },
			{ rel: 'network/diagnostics', label: '网络测试', aliases: 'ping traceroute nslookup 诊断' }
		]
	},

	// Domain 2: SIM 与通信
	{
		id: 'sim', domain: 'cellular', label: 'SIM 与蜂窝', icon: 'sim', rail: true,
		routes: [
			{ rel: 'modem/sim',     label: '卡槽与射频', aliases: 'sim 卡槽 切卡 双卡' },
			{ rel: 'modem/esim',    label: 'eSIM',       aliases: 'esim euicc lpac 码号' },
			{ rel: 'modem/apn',     label: '接入点 APN', aliases: 'apn 接入点' },
			{ rel: 'modem/traffic', label: '流量用量',   aliases: 'traffic 流量 流量池' }
		]
	},
	{
		id: 'sms', domain: 'cellular', label: '短信中心', icon: 'sms', rail: true,
		routes: [
			{ rel: 'modem/sms',     label: '短信收发',   aliases: 'sms 短信 收件箱' },
			{ rel: 'modem/forward', label: '转发与通知', aliases: 'forward 短信转发 来电通知 webhook' }
		]
	},
	{
		id: 'vowifi', domain: 'cellular', label: 'VoWiFi', icon: 'phone', rail: true,
		routes: [
			{ rel: 'network/f50pro-vowifi',       label: '通话与注册', aliases: 'vowifi ims 通话 注册' },
			{ rel: 'network/f50pro-vowifi-route', label: '专线分流',   aliases: 'vowifi epdg 分流 ipsec' }
		]
	},
	{
		id: 'rf', domain: 'cellular', label: '射频与高级', icon: 'cellular',
		routes: [
			{ rel: 'modem/locks',    label: '网络锁定',     aliases: 'lock 锁频 锁小区 band pci' },
			{ rel: 'modem/ttl',      label: 'TTL',          aliases: 'ttl 热点防检测' },
			{ rel: 'modem/at',       label: 'AT 终端',      aliases: 'at 串口 调试' },
			{ rel: 'modem/settings', label: '调制解调器适配', aliases: 'modem 适配 设置' }
		]
	},

	// Domain 3: 网络与代理
	{
		id: 'wifi', domain: 'network', label: 'Wi-Fi 与中继', icon: 'wifi', rail: true,
		routes: [
			{ rel: 'network/wifi-repeater', label: '中继与热点', aliases: 'repeater Wi-Fi 中继 上行 连接 换网 上网方式 二维码 分享热点 热点分享 扫码 QR' },
			{ rel: 'network/wireless',      label: '无线高级设置', aliases: 'wireless wifi ap 无线热点 信道 接入点' }
		]
	},
	{
		id: 'openclash', domain: 'network', label: 'OpenClash', icon: 'services', rail: true,
		routes: [
			{ relPrefix: 'services/openclash', aliases: 'openclash clash 代理 节点' }
		]
	},
	{
		id: 'netcfg', domain: 'network', label: '网络配置', icon: 'network',
		routes: [
			{ rel: 'network/network',  label: '接口与设备', aliases: 'interface 接口 wan lan 设备' },
			{ rel: 'network/dhcp',     label: 'DHCP',       aliases: 'dhcp 租约 静态分配' },
			{ rel: 'network/dns',      label: 'DNS',        aliases: 'dns 解析' },
			{ rel: 'network/firewall', label: '防火墙规则', aliases: 'firewall 区域 端口转发 规则' },
			{ rel: 'network/routes',   label: '静态路由',   aliases: 'static route 静态路由' }
		]
	},

	// Domain 4: 设备与运维
	{
		id: 'keys', domain: 'system', label: '按键与宏', icon: 'keys', rail: true, standalone: true,
		routes: [
			{ rel: 'system/f50pro-keys', label: '按键与宏', aliases: 'keys led 按键 指示灯 宏' }
		]
	},
	{
		id: 'hw', domain: 'system', label: '硬件与扩展', icon: 'addons',
		routes: [
			{ rel: 'modem/device',         label: '外设与硬件参数', aliases: 'usb nfc 硬件 外设' },
			{ rel: 'modem/cpu',            label: '性能与加速',     aliases: 'cpu 性能 调频 加速' },
			{ rel: 'system/f50pro-addons', label: '扩展商店',       aliases: 'addons store 扩展 商店 热拔插 热插拔 插件' }
		]
	},
	{
		id: 'sys', domain: 'system', label: '系统管理', icon: 'system', rail: true,
		routes: [
			{ rel: 'system/system',              label: '系统属性',         aliases: 'hostname 时区 ntp' },
			{ rel: 'system/admin',               label: '管理访问',         aliases: 'password ssh dropbear 密码' },
			{ rel: 'system/startup',             label: '启动项',           aliases: 'startup init rc.local' },
			{ rel: 'system/crontab',             label: '计划任务',         aliases: 'cron crontab 定时' },
			{ rel: 'system/package-manager',     label: '软件包',           aliases: 'apk opkg 软件包' },
			{ rel: 'system/mounts',              label: '挂载点',           aliases: 'mount 磁盘 存储 挂载' },
			{ rel: 'system/leds',                label: '系统指示灯',       aliases: 'leds 指示灯', hideWhenKeysInstalled: true },
			{ rel: 'system/flash',               label: '备份与恢复',       aliases: 'flash 备份 刷机 恢复' },
			{ rel: 'system/f50pro-sysupgrade',   label: '系统与内核升级',   aliases: 'sysupgrade update kernel rollback 系统升级 内核 回退' },
			{ rel: 'system/attendedsysupgrade',  label: '在线升级（慎用）', aliases: 'sysupgrade 升级' },
			{ rel: 'system/reboot',              label: '重启',             aliases: 'reboot 重启' },
			{ rel: 'services/ttyd',              label: '终端',             aliases: 'ttyd shell ssh 终端' }
		]
	},

	// Dynamic fallback module (auto-hidden when empty!)
	{
		id: 'remote', domain: 'system', label: '远程与服务', icon: 'terminal', dynamicFallback: true,
		routes: [
			{ rel: 'services/tailscale', label: 'Tailscale', aliases: 'tailscale vpn 组网 远程' }
		]
	}
];

var HIDDEN_HARDWARE_ROUTES = {
	'modem/battery': true
};

// @menu end routes
// @menu omit legacy-packages
// @menu omit store-icon
// @menu begin radio-icons
	cellular: '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M3 14.5v-2.5M7 14.5v-5M11 14.5v-8M15 14.5v-11"/></svg>',
	sim:      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2.5h5.2L14 6.3V14a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 4 14V4A1.5 1.5 0 0 1 5 2.5z"/><rect x="6.6" y="8.5" width="4.8" height="4" rx="0.8"/></svg>',
// @menu end radio-icons
// @menu begin phone-icon
	phone:    '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.2 3.2h2.4l1.1 3.1-1.5 1.1a8.2 8.2 0 0 0 4.4 4.4l1.1-1.5 3.1 1.1v2.4a1.3 1.3 0 0 1-1.4 1.3A11.3 11.3 0 0 1 2.9 4.6a1.3 1.3 0 0 1 1.3-1.4z"/></svg>',
// @menu end phone-icon
// @menu begin keys-icon
	keys:     '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="13" height="9" rx="2"/><path d="M6 8h.01M9 8h.01M12 8h.01M6.5 11h5"/></svg>',
// @menu end keys-icon
// @menu begin messages-icon
	sms:      '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.2A1.7 1.7 0 0 1 4.7 2.5h8.6A1.7 1.7 0 0 1 15 4.2v6.6a1.7 1.7 0 0 1-1.7 1.7H7.2L3.8 15.2V12.5H4.7A1.7 1.7 0 0 1 3 10.8V4.2z"/></svg>',
// @menu end messages-icon
// @menu begin rpc
var callRepeaterStatus = rpc.declare({ object: 'f50pro-repeater', method: 'status', nobatch: true });
var callVowifiStatus   = rpc.declare({ object: 'f50pro-vowifi',   method: 'status', nobatch: true });
var callUciGet         = rpc.declare({ object: 'uci',             method: 'get',    params: ['config', 'section'], nobatch: true });
var callSmsHead        = rpc.declare({ object: 'mu300status',     method: 'sms_head', params: ['slot'], nobatch: true });
var callAddonBadge     = rpc.declare({ object: 'f50pro-addons',   method: 'store_badge', nobatch: true });
// @menu end rpc
