// @menu begin view-helpers

// The visible breadcrumb and the main landmark share the current page name.
function setPageTitle(moduleName, pageName, domainKey) {
	var prefix = pageName && pageName !== moduleName ? moduleName + ' · ' : '';
	var label = prefix + (pageName || moduleName);
	var heading = document.getElementById('f50-page-heading');
	if (heading) heading.textContent = label;
	var title = document.getElementById('f50-breadcrumb');
	if (!title) return;
	var section = title.querySelector('.f50-crumb-sec');
	var current = title.querySelector('.f50-crumb-cur');
	if (section && domainKey) {
		var domain = DOMAIN_DEFS.find(function (d) { return d.key === domainKey; });
		section.textContent = domain ? domain.label : '控制台';
	}
	if (current) breadcrumbLabel(current, moduleName, pageName);
}

// Read the existing LuCI status nodes after each poll. Never replace the radio
// widget, its restart target or the action buttons indexed by wireless.js.
function wirelessSummary(model, id, stat) {
	var read = function (key) { return model.get('wireless', id, key); };
	var radio = read('.type') === 'wifi-device';
	var mode = radio ? 'radio' : read('mode');
	if (!radio && mode !== 'ap' && mode !== 'sta') return null;

	// L.itemlist emits one span per field. Read only values, never translated labels.
	var fields = Array.from(stat.querySelectorAll('span.nowrap > strong')).map(function (label) {
		return label.nextSibling ? label.nextSibling.textContent : '';
	});
	var device = read('device');
	var disabled = read('disabled') === '1' || (device && model.get('wireless', device, 'disabled') === '1');
	var warning = stat.querySelector('em');
	var pending = !!stat.querySelector('a');
	var restarting = stat.hasAttribute('restart') || !!stat.querySelector('[restart]');
	var role, name, note, state, up;
	if (radio) {
		role = '无线频段';
		var channel = /^(\d+)\s*\(([\d.,]+)/.exec(fields[0] || '');
		var ghz = channel ? parseFloat(channel[2].replace(',', '.')) : 0;
		var band = ghz >= 5.925 && ghz < 7.2 ? '6g' : ghz >= 4.9 && ghz < 5.925 ? '5g' :
			ghz >= 2.4 && ghz < 2.5 ? '2g' : read('band');
		name = ({ '2g': '2.4 GHz', '5g': '5 GHz', '6g': '6 GHz', '60g': '60 GHz' })[band] || id;
		note = channel ? '信道 ' + channel[1] + (ghz ? ' · ' + channel[2] + ' GHz' : '') : '';
		up = !disabled && !warning && !!channel;
		state = up ? '运行中' : warning ? '未运行' : '状态待确认';
	} else {
		role = mode === 'ap' ? '本机热点' : '上级 Wi-Fi';
		name = fields[0] || read('ssid') || id;
		// LuCI only includes BSSID and encryption on an active association.
		up = !disabled && !warning && !pending && /^(?:[0-9a-f]{2}:){5}[0-9a-f]{2}$/i.test(fields[2]) && fields[2] !== '00:00:00:00:00:00';
		note = up ? fields[3] : '';
		state = up ? (mode === 'ap' ? '已开启' : '已关联') :
			warning ? (mode === 'ap' ? '未运行' : '未关联') : '状态待确认';
	}
	if (disabled) state = '已禁用';
	if (pending) state = '待应用';
	if (restarting) state = '重启中';
	return { mode: mode, role: role, name: name, note: note || '', state: state,
		up: up && !pending && !restarting, attention: pending || restarting };
}

function enhanceWirelessRow(row, model) {
	var badge = row.querySelector('[data-name="_badge"]');
	var stat = row.querySelector('[data-name="_stat"]');
	if (!badge || !stat || !badge.firstElementChild || !row.querySelector('.cbi-section-actions')) return;
	var item = wirelessSummary(model, row.dataset.sid, stat);
	var button = badge.querySelector('.f50-wlan-summary');
	if (!item) {
		if (button) button.remove();
		delete row.dataset.wlan;
		return;
	}
	if (!button) {
		button = document.createElement('button');
		button.type = 'button';
		button.className = 'f50-wlan-summary';
		button.setAttribute('aria-expanded', 'false');
		if (!stat.id) stat.id = 'f50-wlan-' + row.dataset.sid;
		button.setAttribute('aria-controls', stat.id);
		button.innerHTML = '<span class="f50-radio-role"></span>' +
			'<span class="f50-wlan-info"><bdi></bdi><small></small></span>' +
			'<span class="f50-wlan-state"></span><span class="f50-wlan-more">详情</span>';
		button.addEventListener('click', function () {
			button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
		});
		badge.appendChild(button);
	}
	if (row.dataset.wlan !== item.mode) {
		row.dataset.wlan = item.mode;
		var icon = item.mode === 'radio' ? ICONS.cellular : item.mode === 'ap' ? ICONS.wifi : ICONS.network;
		var label = button.querySelector('.f50-radio-role');
		label.innerHTML = icon;
		label.firstElementChild.setAttribute('aria-hidden', 'true');
		label.appendChild(document.createTextNode(item.role));
	}
	function update(selector, text) {
		var el = button.querySelector(selector);
		if (el.textContent !== text) el.textContent = text;
	}
	update('bdi', item.name);
	update('small', item.note);
	update('.f50-wlan-state', item.state);
	button.classList.toggle('is-up', item.up);
	if (item.attention && !button.classList.contains('has-alert')) button.setAttribute('aria-expanded', 'true');
	button.classList.toggle('has-alert', item.attention);
}

// The association table includes peers of both AP and station interfaces.
// Its rows are recreated on each poll, but the title and disclosure persist.
function enhanceWirelessPeers(table, heading) {
	var fold = heading.querySelector('[data-fold="stations"]');
	if (!fold) return;
	var count = fold.querySelector('.f50-wlan-count');
	if (!count) {
		count = document.createElement('span');
		count.className = 'f50-wlan-count';
		fold.appendChild(count);
		var toggle = document.createElement('button');
		toggle.type = 'button';
		toggle.className = 'f50-wlan-params';
		toggle.setAttribute('aria-controls', table.id);
		toggle.setAttribute('aria-expanded', 'false');
		toggle.textContent = '详细参数';
		toggle.addEventListener('click', function () {
			var open = table.classList.toggle('f50-wlan-full');
			toggle.setAttribute('aria-expanded', String(open));
			toggle.textContent = open ? '收起参数' : '详细参数';
		});
		heading.appendChild(toggle);
	}
	var badges = table.querySelectorAll('.ifacebadge[data-ifname][data-ssid]');
	var total = badges.length ? String(badges.length) : '';
	if (count.textContent !== total) count.textContent = total;
	heading.querySelector('.f50-wlan-params').hidden = !total;
	badges.forEach(function (badge) {
		var peer = badge.closest('tr');
		if (!peer || peer.cells.length < 5 || badge.querySelector('.f50-wlan-ssid')) return;
		var rates = peer.cells[4].querySelectorAll(':scope > span > span');
		if (rates.length !== 2) return;
		peer.classList.add('f50-wlan-peer');
		var name = document.createElement('bdi');
		name.className = 'f50-wlan-ssid';
		name.textContent = badge.dataset.ssid || badge.dataset.ifname;
		badge.appendChild(name);
		['接收', '发送'].forEach(function (label, i) {
			var rate = document.createElement('span');
			rate.className = 'f50-wlan-rate';
			rate.textContent = label + ' ' + rates[i].textContent.split(/,\s+/)[0];
			peer.cells[4].appendChild(rate);
		});
	});
}

/* LuCI fixes the sample coordinates at load time. Its closing point is the
 * original bottom-right corner. Scale only the traces, leaving axis text,
 * percentage grid lines and the native three-second poll untouched. */
function fitRealtimePlot(svg) {
	if (typeof ResizeObserver !== 'function' || svg.classList.contains('f50-plot')) return;
	var traces = svg.querySelectorAll('polyline');
	if (!traces.length) return;
	svg.classList.add('f50-plot');
	var grid = [];
	svg.querySelectorAll('line').forEach(function (line) {
		var x = line.getAttribute('x1');
		if (x === line.getAttribute('x2') && Number.isFinite(Number(x))) {
			grid.push({ line: line, text: line.nextElementSibling, x: Number(x) });
		}
	});
	function fit() {
		var points = traces[0].points;
		if (!points.numberOfItems || !svg.clientWidth || !svg.clientHeight) return;
		var end = points.getItem(points.numberOfItems - 1);
		if (!(end.x > 0 && end.y > 0)) return;
		var sx = svg.clientWidth / end.x, sy = svg.clientHeight / end.y;
		traces.forEach(function (trace) {
			trace.setAttribute('transform', 'scale(' + sx + ' ' + sy + ')');
		});
		grid.forEach(function (tick) {
			var x = tick.x * sx;
			tick.line.setAttribute('x1', x);
			tick.line.setAttribute('x2', x);
			if (tick.text && tick.text.localName === 'text') tick.text.setAttribute('x', x + 5);
		});
	}
	// The first samples can arrive after layout, including on an inactive tab.
	if (!traces[0].points.numberOfItems) {
		var first = new MutationObserver(function () {
			if (!traces[0].points.numberOfItems) return;
			first.disconnect();
			fit();
		});
		first.observe(traces[0], { attributes: true, attributeFilter: ['points'] });
	}
	new ResizeObserver(fit).observe(svg.parentElement);
}

/* Defaults and zones are two sections of one LuCI map. Use the same form
 * and save/reset handlers when switching between them, including on Back. */
function firewallPanels(tm) {
	var general = tm.querySelector('.tabmenu-item-zones > a');
	if (!general) return;
	var zones = tm.querySelector('.f50-firewall-zones > a');
	if (!zones) {
		var item = document.createElement('li');
		item.className = 'f50-firewall-zones';
		zones = document.createElement('a');
		zones.textContent = _('区域');
		zones.href = general.href.split('#')[0] + '#zones';
		item.appendChild(zones);
		general.parentNode.after(item);
	}
	var map = document.querySelector('#view > #cbi-firewall');
	if (!map) return;
	var defaults = map.querySelector(':scope > #cbi-firewall-defaults');
	var list = map.querySelector(':scope > #cbi-firewall-zone');
	if (!defaults || !list) return;
	general.href = '#defaults';
	zones.href = '#zones';
	general.setAttribute('aria-controls', defaults.id);
	zones.setAttribute('aria-controls', list.id);
	var target = document.getElementById(location.hash.slice(1));
	var selected = location.hash === '#zones' || list.contains(target);
	if (defaults.hidden !== selected) map.scrollTop = 0;
	defaults.hidden = selected;
	list.hidden = !selected;
	[general, zones].forEach(function (link) {
		var current = selected === (link === zones);
		link.parentNode.classList.toggle('active', current);
		if (current) link.setAttribute('aria-current', 'page');
		else link.removeAttribute('aria-current');
	});
}
// @menu end view-helpers
