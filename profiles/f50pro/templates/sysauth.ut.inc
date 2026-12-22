	// @theme begin identity
	const hostname = striptags(boardinfo.hostname ?? 'F50 Pro');
	// @theme end identity
	// @theme omit subtitle
{# @theme begin subtitle-render #}
			<p class="f50-login-sub">5G 路由管理控制台 · 身份验证</p>
{# @theme end subtitle-render #}
{# @theme begin credits #}
		<span title="{{ entityencode(version.distname + ' ' + version.distversion + ' · ' + luci_raw, true) }}">{{ version.distname }} {{ version.distversion }} · {{ luci_short }}</span>
{# @theme end credits #}
{# @theme begin cache #}
		sessionStorage.removeItem('f50v3.nav.v2');
		sessionStorage.removeItem('f50v3.nav.scroll.v1');
{# @theme end cache #}
