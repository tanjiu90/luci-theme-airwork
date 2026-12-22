{# @theme begin board #}
		{% const _f50_board = ubus.call('system', 'board') ?? {}; const _f50_host = striptags(_f50_board.hostname ?? 'F50 Pro'); const _f50_luci_raw = version.luciname ?? 'LuCI'; const _f50_luci_short = trim(replace(_f50_luci_raw, /\s*\(HEAD detached[^)]*\)\s*branch\b|\s+branch$/gi, '')) || 'LuCI'; -%}
{# @theme end board #}
{# @theme begin about #}
				<ul class="breadcrumb" id="modemenu" style="display:none"></ul>
			</div><!-- /.f50-main -->
		</div><!-- /.f50-shell -->

		<template id="f50-about-template">
			<dl class="f50-about">
				<dt>系统版本</dt>
				<dd><a href="{{ entityencode(version.disturl ?? '#', true) }}" target="_blank" rel="noreferrer">{{ entityencode(version.distname) }} {{ entityencode(version.distversion) }}</a></dd>
				<dt>管理界面</dt>
				<dd><a href="https://github.com/openwrt/luci" target="_blank" rel="noreferrer" title="{{ entityencode(_f50_luci_raw, true) }}">{{ entityencode(_f50_luci_short) }}</a></dd>
				<dt>界面字体</dt><dd>MiSans</dd>
				{% if (lua_active): %}<dt>Lua 兼容</dt><dd>已启用</dd>{% endif %}
			</dl>
		</template>

{# @theme end about #}
{# @theme begin drawer-subtitle #}
							<span class="f50-brand-cap">5G · OpenWrt</span>
{# @theme end drawer-subtitle #}
{# @theme begin drawer-links #}
				<nav class="f50-sider-nav" id="f50-drawer-nav" aria-label="完整功能导航"></nav>
				<div class="f50-drawer-foot">
					<a class="f50-btn f50-btn--danger" style="width:100%" href="{{ dispatcher.build_url('admin/logout') }}">退出登录</a>
{# @theme end drawer-links #}
