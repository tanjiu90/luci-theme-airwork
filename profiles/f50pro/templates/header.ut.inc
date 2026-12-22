	// @theme omit usb-discovery
	// @theme begin identity
	const hostname = striptags(boardinfo.hostname ?? 'F50 Pro');
	// @theme end identity
	// @theme omit optional-fonts
	// @theme begin menu-stamp
	const _en_st = fs_stat('/mnt/mu300-disk/addons/state/enabled.list');
	const _menu_sig = `${_md_st?.mtime ?? 0}-${_md_cnt}-${_en_st?.mtime ?? 0}-${_en_st?.size ?? 0}`;
	// @theme end menu-stamp
	// @theme begin view-stamp
	const _vs_mu3 = fs_stat('/www/luci-static/resources/view/mu300');
	const _vs_pks = fs_stat('/mnt/mu300-disk/addons/packs');
	const _view_sig = `${(_vs_sys?.mtime ?? 0)}-${(_vs_net?.mtime ?? 0)}-${(_vs_sta?.mtime ?? 0)}-${(_vs_mu3?.mtime ?? 0)}-${(_vs_pks?.mtime ?? 0)}`;
	const nav_stamp = join(':', [dispatcher.lang ?? 'zh_cn', ctx?.authuser ?? '', theme_ver, _menu_sig]);
	// @theme end view-stamp
// @theme omit theme-locale
{# @theme begin theme-labels #}
					var labels = { light: '浅色模式', dark: '暗夜模式', system: '跟随系统' };
{# @theme end theme-labels #}
{# @theme begin cycle-labels #}
					mbtn.setAttribute('aria-label', '外观主题：' + label + '（点击切换至' + nextLabel + '）');
					mbtn.setAttribute('title', '外观：' + label + '（点击切换）');
{# @theme end cycle-labels #}
{# @theme begin sidebar-restore #}
			var pinKey = 'f50.sidebar.pinned';
			function sidebar(pinned) {
				document.documentElement.dataset.sidebar = pinned ? 'pinned' : 'compact';
				var pin = document.getElementById('f50-sider-pin');
				if (!pin) return;
				pin.setAttribute('aria-pressed', String(pinned));
				pin.title = pinned ? '取消固定侧栏' : '固定侧栏';
			}
			function readSidebar() {
				try { return localStorage.getItem(pinKey) !== '0'; } catch (e) { return true; }
			}
			sidebar(readSidebar());

			window.f50SetTheme = function (pref) { applyTheme(pref, true); };
			window.f50SyncThemeUI = function () { syncButtons(readPref()); };
{# @theme end sidebar-restore #}
{# @theme begin sidebar-events #}
			window.addEventListener('storage', function (ev) {
				if (ev.key === KEY) applyTheme(readPref(), false);
				if (ev.key === pinKey) sidebar(readSidebar());
			});
			document.addEventListener('DOMContentLoaded', function () {
				var pin = document.getElementById('f50-sider-pin');
				if (pin) {
					sidebar(readSidebar());
					pin.addEventListener('click', function () {
						var pinned = pin.getAttribute('aria-pressed') !== 'true';
						sidebar(pinned);
						try { localStorage.setItem(pinKey, pinned ? '1' : '0'); } catch (e) {}
					});
				}
				syncButtons(readPref());
{# @theme end sidebar-events #}
{# @theme begin preload #}
		<link rel="preload" as="font" type="font/woff2" crossorigin href="{{ media }}/fonts/MiSans-Regular.woff2?v={{ theme_ver }}">
{# @theme end preload #}
{# @theme begin page-assets #}
		<link rel="stylesheet" href="{{ media }}/main.css?v={{ theme_ver }}">
{# @theme end page-assets #}
{# @theme begin navigation #}
			<!-- L1a: Adaptive Floating Icon Rail (>=1536px dual rail & 768-1023px tablet rail) -->
			<aside class="f50-rail" id="f50-rail" aria-label="快捷导航轨">
				<a class="f50-rail-brand" data-f50-home href="{{ dispatcher.build_url('admin') }}" title="{{ entityencode(hostname, true) }}">
					<img src="{{ media }}/images/logo.svg?v={{ theme_ver }}" alt="" width="34" height="34">
				</a>
				<button type="button" class="f50-rail-btn f50-tablet-drawer-btn" id="f50-tablet-open" title="展开全部导航" aria-label="展开全部导航" aria-controls="f50-drawer" aria-expanded="false">
					<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3.5 5.5h13M3.5 10h13M3.5 14.5h13"/></svg>
				</button>
				<nav class="f50-rail-nav" id="f50-rail-nav" aria-label="高频模块快捷入口"></nav>
				<div class="f50-rail-foot">
					<a class="f50-rail-btn" href="{{ dispatcher.build_url('admin/logout') }}" title="{{ _('Log out') }}" aria-label="{{ _('Log out') }}">
						<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5H3.5A1.5 1.5 0 0 0 2 4v8a1.5 1.5 0 0 0 1.5 1.5H6"/><path d="M10.5 11.5L14 8l-3.5-3.5"/><path d="M14 8H6"/></svg>
					</a>
				</div>
			</aside>

			<!-- L1b: Fixed Floating Text Sidebar (12-Module IA) -->
			<aside class="f50-sider" id="f50-sider" aria-label="{{ _('Navigation') }}">
				<div class="f50-sider-brand">
					<a class="f50-brand-link" aria-label="返回首页" data-f50-home href="{{ dispatcher.build_url('admin') }}">
						<span class="f50-brand-mark"><img src="{{ media }}/images/logo.svg?v={{ theme_ver }}" alt="" width="32" height="32"></span>
						<span class="f50-brand-copy">
							<span class="f50-brand-name">{{ entityencode(hostname) }}</span>
							<span class="f50-brand-cap">5G · OpenWrt</span>
						</span>
					</a>
				</div>

				<nav class="f50-sider-nav" id="f50-sidebar-nav" aria-label="功能导航"></nav>

				<div class="f50-sider-foot">
					<button type="button" class="f50-sider-pin" id="f50-sider-pin" aria-label="固定侧栏" aria-controls="f50-sidebar-nav" aria-pressed="true">
						<svg width="19" height="19" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.5" y="3" width="17" height="14" rx="3"/><path d="M8 3v14H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"/></svg>
					</button>
					<span class="f50-sider-ver" title="{{ entityencode(version.distname + ' ' + version.distversion, true) }}">
						<span class="f50-dist-name">{{ version.distname }} </span>{{ version.distversion }}
					</span>
					<a class="f50-sider-logout" href="{{ dispatcher.build_url('admin/logout') }}" title="{{ _('Log out') }}" aria-label="{{ _('Log out') }}">
						<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2.5H3.5A1.5 1.5 0 0 0 2 4v8a1.5 1.5 0 0 0 1.5 1.5H6"/><path d="M10.5 11.5L14 8l-3.5-3.5"/><path d="M14 8H6"/></svg>
						<span>退出</span>
					</a>
				</div>
			</aside>

			<!-- Hidden legacy hook for 3rd-party LuCI/mu300 compatibility -->
{# @theme end navigation #}
{# @theme begin status-link #}
							<a class="f50-live-pill is-warn" id="f50-live-pill" data-f50-home href="{{ dispatcher.build_url('admin') }}" title="上游连接状态，未检测互联网连通性">
								<span class="f50-status-dot" aria-hidden="true"></span>
								<span id="f50-live-pill-text">上游待确认</span>
							</a>
{# @theme end status-link #}
{# @theme omit overview #}
{# @theme omit usb-panel #}
