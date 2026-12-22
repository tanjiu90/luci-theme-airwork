// @menu omit package-filters
// @menu begin firewall
		if (tm && page.indexOf('admin-network-firewall') === 0) {
			firewallPanels(tm);
			if (!this._firewallNavigation) {
				this._firewallNavigation = function () {
					var menu = document.getElementById('tabmenu');
					if (menu) firewallPanels(menu);
				};
				window.addEventListener('hashchange', this._firewallNavigation);
			}
		}
// @menu end firewall
// @menu begin packages
		// Case B: Dock package-manager ul.cbi-tabmenu.mode inside top of package table card
		if (page === 'admin-system-package-manager') {
			var action = view.querySelector('#action-label + .control-group');
			var download = view.querySelector('#download-label');
			var language = view.querySelector('input[name="filter_i18n"]');
			if (action && download && language && !action.querySelector('.f50-package-more')) {
				var settings = [download.parentNode, language.closest('.controls > div')];
				action.parentNode.after(settings[0]);
				['filter', 'download'].forEach(function (id) {
					var input = view.querySelector('#' + id + '-label + .control-group input');
					if (input) input.setAttribute('aria-labelledby', id + '-label');
				});
				var more = document.createElement('button');
				more.type = 'button';
				more.className = 'btn f50-package-more';
				more.textContent = '更多选项';
				more.setAttribute('aria-controls', 'f50-pkg-0 f50-pkg-1');
				more.title = '下载并安装软件包、翻译包显示方式';
				function toggle(show) {
					more.setAttribute('aria-expanded', String(show));
					settings.forEach(function (el, i) {
						el.id = 'f50-pkg-' + i;
						el.hidden = !show;
					});
				}
				more.addEventListener('click', function () { toggle(settings[0].hidden); });
				action.appendChild(more);
				toggle(false);
			}
			var uls = view.querySelectorAll('ul.cbi-tabmenu');
			for (var u = 0; u < uls.length; u++) {
				var modeUl = uls[u];
				if (!modeUl.classList || !modeUl.classList.contains('mode')) continue;
				if (modeUl.parentNode !== view) continue;
				var nextSec = modeUl.nextElementSibling;
				if (nextSec && nextSec.classList && nextSec.classList.contains('cbi-section')) {
					nextSec.insertBefore(modeUl, nextSec.firstChild);
					modeUl.classList.add('f50-mode-docked');
					// LuCI keeps the same table across pages and filters.
					var resetList = function () {
						var pane = view.querySelector('#packages')?.closest('.f50-obs-scroll');
						if (pane) pane.scrollTop = 0;
					};
					view.addEventListener('click', function (event) {
						if (event.target.closest('.pager button, .cbi-tabmenu.mode, #filter-label + .control-group button')) resetList();
					});
					view.addEventListener('input', function (event) {
						if (event.target.matches('[name="filter"], [name="filter_i18n"]')) resetList();
					});
				}
				break;
			}
		}
// @menu end packages
// @menu begin realtime
	enhanceRealtimeHeader: function () {
		var page = document.body.getAttribute('data-page') || '';
		if (page.indexOf('admin-status-realtime') !== 0) return;
		if (typeof ResizeObserver === 'function') {
			document.querySelectorAll('#view .cbi-section > div > svg:not(.f50-plot)').forEach(fitRealtimePlot);
		}
		var tm = document.getElementById('tabmenu');
		if (!tm) return;
		if (tm.querySelector('ul.tabs') && tm.classList) {
			tm.classList.add('f50-rt-toolbar');
		}
		var removePicker = function () {
			var old = document.getElementById('f50-rt-picker');
			if (old && old.parentNode) old.parentNode.removeChild(old);
		};
		var currentTabs = function () {
			var map = document.getElementById('map');
			if (!map) return null;
			for (var i = 0; i < map.children.length; i++) {
				var ch = map.children[i];
				if (ch && ch.tagName === 'UL' && ch.classList.contains('cbi-tabmenu')) return ch;
			}
			return map.querySelector('ul.cbi-tabmenu');
		};
		var tabUl = currentTabs();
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
		if (tabUl.classList) tabUl.classList.add('f50-rt-tabmenu-proxied');

		var sig = items.map(function (it) { return it.idx + ':' + it.text; }).join('\n');
		var picker = document.getElementById('f50-rt-picker');
		if (picker && picker.parentNode === tm && picker._f50TabList === tabUl && picker.dataset && picker.dataset.f50Sig === sig) {
			var curSel = document.getElementById('f50-rt-select');
			if (curSel && curSel.value !== String(activeIdx)) curSel.value = String(activeIdx);
			return;
		}
		removePicker();

		picker = document.createElement('div');
		picker.id = 'f50-rt-picker';
		picker.className = 'f50-rt-picker';
		picker._f50TabList = tabUl;
		if (picker.dataset) picker.dataset.f50Sig = sig;

		var lbl = document.createElement('label');
		lbl.className = 'f50-rt-picker-label';
		lbl.setAttribute('for', 'f50-rt-select');
		lbl.textContent = page.indexOf('wireless') >= 0 ? '无线射频' : '监控接口';

		var sel = document.createElement('select');
		sel.id = 'f50-rt-select';
		sel.className = 'f50-rt-select';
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
			// A redraw can replace the list before the next animation frame.
			var liveTabs = currentTabs();
			if (!liveTabs) return;
			var chosen = parseInt(sel.value, 10);
			var lis = [];
			for (var k = 0; k < liveTabs.children.length; k++) {
				var c = liveTabs.children[k];
				if (c && c.tagName && c.tagName.toUpperCase() === 'LI') lis.push(c);
			}
			var targetLi = lis[chosen];
			if (!targetLi || !items[chosen]) return;
			if (liveTabs !== tabUl && String(targetLi.textContent || '').replace(/\s+/g, ' ').trim() !== items[chosen].text) return;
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
		if (typeof window !== 'undefined' && window.F50UI && typeof window.F50UI.hoverSelect === 'function') {
			window.F50UI.hoverSelect(sel, { overlay: true, wrapClass: 'f50-hsel--rt' });
		}
	},
// @menu end realtime
