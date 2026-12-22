// @menu begin disclosures
	/* Enhance only known optional regions. Leave status, errors, form state and
	 * action handlers under the owning view's control, including on older packs. */
	initDisclosures: function (page) {
		var view = document.getElementById('view');
		if (!view || !view.dataset || view.dataset.f50Disclosures || typeof MutationObserver !== 'function') return;
		if (page === 'admin-modem-sms') {
			view.dataset.f50Disclosures = '1';
			function bindComposer() {
				var field = view.querySelector('#mud-sms-text');
				if (!field) return false;
				var original = field.placeholder;
				if (!original || !window.matchMedia) return true;
				var short = /^输入短信/.test(original) ? '写短信' : /message/i.test(original) ? 'Message' : '';
				if (!short) return true;
				var phone = window.matchMedia('(max-width: 767px) and (orientation: portrait)');
				function updateHint() {
					field.placeholder = phone.matches ? short : original;
				}
				if (!field.title) field.title = original;
				if (!field.hasAttribute('aria-label')) field.setAttribute('aria-label', original);
				updateHint();
				phone.addEventListener('change', updateHint);
				return true;
			}
			if (!bindComposer()) {
				var pending = new MutationObserver(function () {
					if (bindComposer()) pending.disconnect();
				});
				pending.observe(view, { childList: true, subtree: true });
			}
			// Opening a thread shortens the list. Keep the chosen row in view
			// without moving the page or disturbing list scroll during polling.
			view.addEventListener('click', function (ev) {
				var row = ev.target.closest('#mud-sms-convs .mud-conv.sel');
				if (!row || row.closest('.is-select-mode') || window.innerWidth >= 768) return;
				var list = row.closest('#mud-sms-convs');
				window.requestAnimationFrame(function () {
					if (!list.isConnected) return;
					var selected = list.querySelector('.mud-conv.sel');
					if (!selected) return;
					var box = list.getBoundingClientRect(), item = selected.getBoundingClientRect();
					if (item.top < box.top) list.scrollTop += item.top - box.top;
					else if (item.bottom > box.bottom) list.scrollTop += item.bottom - box.bottom;
				});
			});
			return;
		}
		var prefix = 'f50.disclosure.v1.' + page + '.';
		var entries = Object.create(null);
		var focused = null;
		var hotspotShown = false;
		function find(selector) { return view.querySelector(selector); }
		function owner(selector, container) {
			var node = find(selector);
			return node && node.closest(container);
		}

		function mount(key, parts, title, options) {
			if (!parts.length || (entries[key] && entries[key].button.isConnected)) return;
			var opt = options || {};
			var heading = typeof title === 'string' ? null : title;
			if (heading && heading.childElementCount) return;
			var b = document.createElement('button');
			b.type = 'button';
			b.className = 'f50-disclosure' + (heading ? '' : ' f50-disclosure-inline');
			b.dataset.fold = key;
			b.textContent = heading ? heading.textContent : title;
			if (opt.label) b.setAttribute('aria-label', opt.label);
			if (opt.summary) {
				var summary = document.createElement('span');
				summary.className = 'f50-disclosure-summary';
				summary.textContent = opt.summary.textContent;
				b.appendChild(summary);
			}
			b.setAttribute('aria-controls', parts.map(function (node, index) {
				if (!node.id) node.id = 'f50-region-' + key + '-' + index;
				return node.id;
			}).join(' '));

			var saved = null;
			if (entries[key]) saved = entries[key].button.getAttribute('aria-expanded');
			else try { saved = localStorage.getItem(prefix + key); } catch (e) {}
			function show(open, persist) {
				b.setAttribute('aria-expanded', String(open));
				parts.forEach(function (n) { n.classList.toggle('f50-region-hidden', !open); });
				if (opt.card) opt.card.classList.toggle('f50-card-folded', !open);
				if (persist) try { localStorage.setItem(prefix + key, String(open)); } catch (e) {}
			}
			entries[key] = { button: b, parts: parts, show: show };
			b.addEventListener('click', function () { show(b.getAttribute('aria-expanded') !== 'true', true); });
			b.addEventListener('focus', function () { focused = b; });
			b.addEventListener('blur', function () { if (b.isConnected) focused = null; });
			if (heading) {
				heading.textContent = '';
				heading.appendChild(b);
			} else {
				parts[0].before(b);
			}
			var hash = location.hash && document.getElementById(location.hash.slice(1));
			show(parts.some(function (n) { return n.contains(document.activeElement) || (hash && n.contains(hash)); })
				|| (saved == null ? !!opt.open : saved === 'true'));
			if (focused && focused.dataset.fold === key && document.activeElement === document.body)
				b.focus({ preventScroll: true });
		}

		function card(key, box, open, extra) {
			if (!box || !box.firstElementChild || (entries[key] && entries[key].button.isConnected)) return;
			var head = box.firstElementChild;
			var title = head.matches('h3') ? head : head.querySelector('h3');
			if (!title) return;
			var parts = Array.from(box.children).slice(1).filter(function (n) {
				return !n.matches('[role="alert"], [role="status"], .sim-prof-banner, .mud-cpu-status');
			});
			var notes = '.sim-card-desc, .mud-dev-sub, .mud-note, .f50v-title + .f50v-sub, .f50r-sub, .f50k-sub, .f50u-sub, .vr-sub';
			parts = parts.concat(Array.from(head.querySelectorAll(notes + (extra ? ', ' + extra : ''))));
			mount(key, parts, title, { card: box, open: open });
		}
		function inline(key, target, label, open) {
			if (target) mount(key, [target], label, { open: open });
		}

		// Keep LuCI's table and row nodes intact. Only decorate known reports,
		// never configuration grids or pages that already supply a filter.
		function report(wrap, key, label, title, open) {
			var table = wrap.querySelector(':scope > table, :scope > .table');
			if (!table || wrap.dataset.f50Report || table.querySelector('input, textarea, select')) return;
			var rows = function () {
				return Array.from(table.querySelectorAll(':scope > tbody > tr, :scope > tr, :scope > .tr')).filter(function (row) {
					return !row.matches('.table-titles, .cbi-section-table-titles, .placeholder') && row.querySelector('td, .td');
				});
			};
			if (!title && rows().length < 8) return;
			if (title) mount(key, [wrap], title, { open: open });
			var toggle = title && title.querySelector('.f50-disclosure');
			if (title && !toggle) return;
			wrap.dataset.f50Report = key;
			if (!wrap.id) wrap.id = 'f50-report-' + key;
			var head = title || document.createElement('div');
			head.classList.add('f50-table-tools');
			if (!title) wrap.before(head);
			var count = document.createElement('span');
			count.className = 'f50-row-count';
			(toggle || head).appendChild(count);
			var filter = document.createElement('input');
			filter.type = 'search';
			filter.placeholder = label;
			filter.autocomplete = 'off';
			filter.setAttribute('aria-label', title ? toggle.textContent + '，' + label : label);
			filter.setAttribute('aria-controls', wrap.id);
			head.appendChild(filter);
			var empty = document.createElement('p');
			empty.className = 'f50-report-empty';
			empty.textContent = '没有匹配的记录';
			empty.setAttribute('role', 'status');
			wrap.appendChild(empty);
			function update() {
				var term = filter.value.trim().toLowerCase(), list = rows(), matches = 0;
				list.forEach(function (row) {
					var hit = !term || row.textContent.toLowerCase().indexOf(term) >= 0;
					row.classList.toggle('f50-no-match', !hit);
					if (hit) matches++;
				});
				var text = (term ? matches + ' / ' : '') + list.length + ' 条';
				if (count.textContent !== text) count.textContent = text;
				filter.hidden = !filter.value && list.length < 8 && document.activeElement !== filter;
				empty.hidden = !term || matches > 0 || !list.length;
			}
			filter.addEventListener('input', function () { update(); wrap.scrollTop = 0; });
			filter.addEventListener('keydown', function (ev) {
				if (ev.key === 'Enter') ev.preventDefault();
			});
			// LuCI replaces rows after an action. Keep the query and refresh the count.
			new MutationObserver(update).observe(table, { childList: true, subtree: true, characterData: true });
			update();
		}
		function routeReports() {
			view.querySelectorAll('.cbi-section[data-tab$="routing"]').forEach(function (section) {
				section.querySelectorAll(':scope > .f50-obs-scroll').forEach(function (wrap, i) {
					var title = wrap.previousElementSibling;
					if (title && title.matches('h3')) {
						report(wrap, section.dataset.tab + '-' + i, '筛选地址、接口或协议', title, i === 1);
					}
				});
			});
		}
		var pages = {
			'admin-status-routesj': routeReports,
			'admin-status-routes': routeReports,
			'admin-status-realtime-connections': function () {
				if (entries.connections && entries.connections.button.isConnected) return;
				var settings = find('#settings-row'), list = owner('#connections', '.cbi-section-node');
				if (!settings || !list || !settings.querySelector('#filter-connections')) return;
				var parts = [settings, list];
				var gap = settings.nextElementSibling;
				if (gap && gap.tagName === 'BR') parts.push(gap);
				mount('connections', parts, '连接明细', { open: false });
			},
			'admin-status-processes': function () {
				var wrap = find('.cbi-section > .f50-obs-scroll');
				if (wrap) report(wrap, 'processes', '筛选进程、用户或 PID');
			},
			'admin-system-startup': function () {
				var wrap = find('[data-tab="init"] > .f50-obs-scroll');
				if (wrap) report(wrap, 'init', '筛选启动项');
			},
			'admin-network-dhcp': function () {
				['lease_status_table', 'lease6_status_table'].forEach(function (id) {
					var wrap = owner('#' + id, '.f50-obs-scroll');
					if (wrap) report(wrap, id, '筛选主机、IP 或 MAC');
				});
				var box = find('#cbi-dhcp-host');
				var help = box && box.querySelector(':scope > .cbi-section-descr');
				if (!help || !box.querySelector(':scope > .cbi-section-table')) return;
				if (!box.querySelector(':scope > .f50-lease-title')) {
					var title = document.createElement('h4');
					title.className = 'f50-lease-title';
					title.textContent = '静态租约';
					help.before(title);
				}
				inline('lease-help', help, '配置说明');
			},
			'admin-network-f50pro-vowifi': function () {
				[0, 1].forEach(function (slot) {
					var eye = find('#f50v-eye-slot' + slot);
					var box = eye && eye.closest('.f50v-stat');
					var params = box && box.querySelector('.f50v-stat-m');
					if (!params || !params.querySelector('.f50v-kv-line')) return;
					var details = [params, eye];
					var probe = box.querySelector('.f50v-actions > button:first-child');
					if (probe && /APDU/.test(probe.textContent)) details.push(probe);
					mount('sim-' + slot, details, '注册详情', { label: 'Slot ' + slot + ' 注册详情' });
				});
				var status = owner('#f50v-master-switch', '.f50v-card');
				var route = status && status.querySelector('.f50v-grid2 + .f50v-grid2');
				if (route) mount('route', [route], '专线与双卡路由', { summary: route.querySelector('.f50v-stat-v') });
				var tools = owner('#f50v-ussd-code', '.f50v-card');
				var sms = tools && tools.querySelector('#f50v-sms-center-card #f50v-goto-sms');
				if (sms && tools.querySelector('.f50v-head')) {
					sms.classList.remove('primary');
					sms.textContent = '前往短信中心';
					tools.querySelector('.f50v-head').appendChild(sms);
				}
				card('ussd', tools);
				card('logs', owner('.f50v-log', '.f50v-card'));
			},
			'admin-network-f50pro-vowifi-route': function () {
				var countries = owner('.vr-table input[type="checkbox"]', '.vr-card');
				if (countries) card('countries', countries, !countries.querySelector('input:checked'));
				card('custom', owner('.vr-card > .vr-note', '.vr-card'), false, '.vr-actions');
			},
			'admin-network-wireless': function () {
				var rows = view.querySelectorAll(':scope > .cbi-map > .cbi-tblsection tr[data-sid]');
				if (rows.length) window.F50UI?.mountHotspotShare?.(rows[0].closest('.cbi-tblsection'));
				if (rows.length && !wirelessModel && !loadingWireless) {
					loadingWireless = true;
					L.require('uci').then(function (model) {
						wirelessModel = model;
						if (view.isConnected) enhance();
					}).catch(function () { loadingWireless = false; });
				}
				if (wirelessModel) rows.forEach(function (row) { enhanceWirelessRow(row, wirelessModel); });
				var stations = find('#wifi_assoclist_table');
				var box = stations && stations.closest('.cbi-section');
				var title = box && box.querySelector(':scope > h3');
				if (title) {
					mount('stations', [stations.closest('.f50-obs-scroll') || stations], title, { open: true });
					enhanceWirelessPeers(stations, title);
				}
			},
			'admin-network-wifi-repeater': function () {
				var link = find('.f50r-pair a[href$="/network/wireless"]');
				if (link) window.F50UI?.mountHotspotShare?.(link.parentElement, link);
				// A dashboard link should land on the local AP, never on the
				// upstream login form. Don't open an editor or focus the keyboard.
				if (location.hash === '#f50-hotspot' && !hotspotShown) {
					var ap = owner('.f50r-pair a[href$="/network/wireless"]', '.f50r-card') ||
						owner('#f50r-ap-ssid', '.f50r-card');
					if (ap && !ap.closest('[hidden]')) {
						hotspotShown = true;
						if (!ap.id) ap.id = 'f50-hotspot';
						ap.tabIndex = -1;
						ap.focus({ preventScroll: true });
						ap.scrollIntoView({ block: 'center' });
					}
				}
				// Newer repeater versions own their disclosure state and edit panels.
				if (find('.f50r-workspace')) return;
				inline('handover', owner('.f50r-sw-grid', '.f50r-policy'), '切换与休眠设置');
				var keys = owner('.f50r-head > button.f50r-btn', '.f50r-card');
				if (keys && keys.querySelector('.f50r-grid3')) card('keys', keys, false, '.f50r-btn');
				card('uplink', owner('#f50r-sta-ssid', '.f50r-card'), true, '.f50r-btn');
				card('hotspot', owner('#f50r-ap-ssid', '.f50r-card'), true);
			},
			'admin-modem-sim': function () {
				card('mapping', find('.sim-pair-card'));
				card('profiles', find('#mud-sim-profiles-card'));
			},
			'admin-modem-traffic': function () {
				card('plan', find('.mud-tr-config-card'));
				card('months', find('.mud-tr-months-card'));
			},
			'admin-modem-forward': function () {
				card('notifications', owner('#mud-fwd-bl-adv', '.fwd-card'), true);
				card('history', owner('#mud-fwd-history', '.fwd-card'), true, '.fwd-sec-head-actions');
			},
			'admin-modem-device': function () {
				card('adapters', find('#mud-usb-adapters-card'));
				card('performance', find('.mud-network-performance'));
				card('buttons', find('.mud-buttons'));
				card('nfc', find('.mud-nfc'));
			},
			'admin-modem-cpu': function () {
				card('thermal', owner('.mud-cpu-thermal-scroll', '.mud-cpu-section'));
			},
			'admin-modem-at': function () {
				inline('commands', owner('.mud-at-grid + div > .mud-chiprow', '.mud-at-grid + div'), '常用 AT 命令');
			},
			'admin-modem-locks': function () {
				card('bands', find('.mud-lock-band-sec'), true);
				inline('neighbors', owner('#mud-neigh', '.mud-scroll'), '邻区信号列表');
				card('reset', find('.mud-lock-reset-sec'));
			},
			'admin-system-f50pro-keys': function () {
				card('led', owner('.f50k-head > .f50k-actions a', '.f50k-card'), false, '.f50k-actions');
				inline('timing', find('.f50k-card > .f50k-global'), '连击、闪灯与热点设置');
				Array.from(view.querySelectorAll('.f50k-head + .f50k-rows:last-child')).forEach(function (rows) {
					if (rows.previousElementSibling.querySelector(':scope > button.primary')) card('macros', rows.parentElement, false, 'button.primary');
				});
				card('logs', owner('.f50k-log', '.f50k-card'));
			},
			'admin-system-f50pro-addons': function () {
				var grid = find('.f50a-store-grid');
				if (grid && !grid.closest('.f50a-maintenance')) mount('source', [grid], '更新源与离线安装', { summary: grid.querySelector('.f50a-store-box .f50a-sub') });
			},
			'admin-system-f50pro-sysupgrade': function () {
				inline('log', find('.f50u-term'), '升级日志');
				view.querySelectorAll('.f50u-head + .f50u-form').forEach(function (form) {
					if (form.previousElementSibling.querySelector('.f50u-badge')) card('policy', form.parentElement);
				});
			}
		};
		var wirelessModel = null, loadingWireless = false;
		var enhance = pages[page];
		if (!enhance) return;
		view.dataset.f50Disclosures = '1';
		function reveal(node) {
			if (!node) return;
			Object.keys(entries).forEach(function (key) {
				var entry = entries[key];
				if (entry.parts.some(function (part) { return part.contains(node); })) entry.show(true);
			});
		}
		view.addEventListener('invalid', function (ev) { reveal(ev.target); }, true);
		function anchor() { if (location.hash) reveal(document.getElementById(location.hash.slice(1))); }
		window.addEventListener('hashchange', function () {
			hotspotShown = false;
			if (page === 'admin-network-wifi-repeater') enhance();
			anchor();
		});
		var observer = new MutationObserver(function (changes) {
			if (!changes.some(function (change) {
				return Array.from(change.addedNodes).some(function (n) {
					return n.nodeType === 1 && !n.classList.contains('f50-disclosure');
				});
			})) return;
			enhance();
			observer.takeRecords();
		});
		enhance();
		anchor();
		observer.observe(view, { childList: true, subtree: true });
	},

// @menu end disclosures
