// @menu begin badge-state
		this._smsUnreadTotal = 0;
		this._addonUpdateCount = 0;
// @menu end badge-state
// @menu begin badge-init
		this.initSmsUnreadBadge();
		this.initAddonUpdateBadge();
// @menu end badge-init
// @menu begin home-targets
	setHomeLinks: function (href) {
		var links = document.querySelectorAll('[data-f50-home]');
		for (var i = 0; i < links.length; i++) links[i].href = href || L.url('admin');
	},

	// Use the current LuCI routes, never the pre-rendered navigation cache.
	syncHomeShortcuts: function (modules) {
		if (this._clearHomeShortcuts) this._clearHomeShortcuts();
		this._clearHomeShortcuts = null;
		if (!modules || document.body.getAttribute('data-page') !== 'admin-home') return;
		var root = document.getElementById('maincontent');
		if (!root || !window.matchMedia) return;
		var portrait = window.matchMedia('(max-width: 767px)');
		var routes = new Map();
		modules.forEach(function (mod) {
			mod.items.forEach(function (item) { if (item.href) routes.set(item.rel, item.href); });
		});
		if (!routes.has('home')) return;

		var bar, details, clientButton, qr;
		var shareable = routes.has('network/wireless') || routes.has('network/wifi-repeater');
		function mountQR() {
			if (!shareable || !window.F50Hotspot || qr?.isConnected) return;
			var stat = root.querySelector('#f50-hero-ap')?.parentElement;
			var label = stat?.querySelector('.f50-hero-stat-k');
			if (!label) return;
			qr = document.createElement('button');
			qr.className = 'f50-home-qr';
			qr.type = 'button';
			qr.title = '分享热点二维码';
			qr.setAttribute('aria-label', qr.title);
			qr.setAttribute('aria-haspopup', 'dialog');
			qr.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3m-7 4h3m3-1h1v1h-1z"/></svg>';
			qr.addEventListener('click', function () { window.F50Hotspot.choose(this); });
			label.appendChild(qr);
		}
		var devicesIcon = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 12H3a1.5 1.5 0 0 1-1.5-1.5V4A1.5 1.5 0 0 1 3 2.5h10A1.5 1.5 0 0 1 14.5 4v1M6.5 12v3m-3 0h5"/><rect x="11" y="7.5" width="5.5" height="8.5" rx="1.4"/></svg>';
		function clear() {
			if (bar) bar.remove();
			if (details) details.remove();
			bar = details = clientButton = null;
		}
		function splitQuality() {
			// Keep the score with expanded details after each dashboard poll.
			var op = root.querySelector('#mud-op');
			if (!op || op.childElementCount || !op.firstChild || op.firstChild.nodeType !== 3) return;
			var text = op.textContent;
			var index = text.lastIndexOf(' · 信号 ');
			if (index < 1) return;
			var quality = document.createElement('span');
			quality.className = 'f50-home-score';
			quality.textContent = text.slice(index);
			op.firstChild.nodeValue = text.slice(0, index);
			op.appendChild(quality);
		}
		function mount() {
			var hero = root.querySelector('.f50-hero-uplink');
			var foot = hero && hero.querySelector('.f50-hero-foot');
			if (!foot) return;
			var clients = root.querySelector('[data-fold-sec="sec-clients"]');
			var toggle = clients && clients.querySelector('[data-fold-key="sec-clients"]');
			if (bar && bar.parentElement === hero && details.parentElement === foot && toggle === clientButton) return;
			clear();
			clientButton = toggle;
			bar = document.createElement('nav');
			bar.className = 'f50-home-shortcuts';
			bar.setAttribute('aria-label', '常用操作');
			function add(label, icon, href, action) {
				if (!href && !action) return;
				var control = document.createElement(href ? 'a' : 'button');
				if (href) control.href = href;
				else {
					control.type = 'button';
					control.addEventListener('click', action);
				}
				var badge = document.createElement('span');
				badge.setAttribute('aria-hidden', 'true');
				badge.innerHTML = icon;
				control.append(badge, label);
				bar.appendChild(control);
			}
			add('切换 SIM', ICONS.sim, routes.get('modem/sim'));
			add('流量用量', ICONS.chart, routes.get('modem/traffic'));
			if (toggle) add('已连设备', devicesIcon, null, function () {
				if (clients.classList.contains('is-collapsed')) toggle.click();
				toggle.focus({ preventScroll: true });
				clients.scrollIntoView({ block: 'start' });
			});
			var repeater = routes.get('network/wifi-repeater');
			if (repeater) add('热点设置', ICONS.wifi, repeater.split('#')[0] + '#f50-hotspot');
			if (!bar.childElementCount) return;
			details = document.createElement('button');
			details.type = 'button';
			details.className = 'f50-home-link-details';
			details.textContent = '链路详情';
			details.setAttribute('aria-controls', 'mud-metric-chips mud-cellline f50-hero-nego f50-hero-q f50-hero-usage-val f50-hero-ap');
			details.setAttribute('aria-expanded', 'false');
			details.addEventListener('click', function () {
				this.setAttribute('aria-expanded', this.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
				var dock = document.getElementById('f50-mobile-tabbar');
				if (!dock || !dock.offsetHeight) return;
				var diff = this.getBoundingClientRect().bottom - dock.getBoundingClientRect().top + 8;
				if (diff > 0) window.scrollBy(0, diff);
			});
			foot.prepend(details);
			hero.insertBefore(bar, hero.querySelector('.f50-hero-stats') || foot);
		}

		// The view and the menu arrive independently. Ignore live metric updates.
		var observer = new MutationObserver(function () {
			mountQR();
			if (!portrait.matches) return;
			splitQuality();
			if (bar && bar.isConnected && details.isConnected && clientButton && clientButton.isConnected) return;
			mount();
		});
		function resize() {
			observer.disconnect();
			if (portrait.matches || (shareable && window.F50Hotspot))
				observer.observe(root, { childList: true, subtree: true });
			mountQR();
			if (!portrait.matches) return clear();
			splitQuality();
			mount();
		}
		portrait.addEventListener('change', resize);
		resize();
		this._clearHomeShortcuts = function () {
			portrait.removeEventListener('change', resize);
			observer.disconnect();
			if (qr) qr.remove();
			clear();
		};
	},

// @menu end home-targets
// @menu begin nav-reset
		this.syncHomeShortcuts(null);
		this.setHomeLinks();
		this.cmdkItems = [];
		['f50-sidebar-nav', 'f50-drawer-nav', 'f50-drawer-quick', 'f50-rail-nav', 'f50-subhub', 'f50-mobile-tabbar', 'tabmenu'].forEach(function (id) {
			var el = document.getElementById(id);
			if (el) el.innerHTML = '';
		});
// @menu end nav-reset
// @menu begin read-scroll
			if (typeof raw.rail === 'number' && isFinite(raw.rail) && raw.rail >= 0) out.rail = Math.round(raw.rail);
// @menu end read-scroll
// @menu begin save-scroll
			var cur = this.readNavScroll();
			var changed = false;
			['side', 'rail'].forEach(function (k) {
				if (typeof partial[k] === 'number' && isFinite(partial[k]) && partial[k] >= 0) {
					var v = Math.round(partial[k]);
					if (cur[k] !== v) {
						cur[k] = v;
						changed = true;
					}
				}
			});
			if (changed) sessionStorage.setItem(NAV_SCROLL_KEY, JSON.stringify(cur));
// @menu end save-scroll
// @menu begin capture-scroll
		var railNav = document.getElementById('f50-rail-nav');
		if (this.hasNavContent(railNav) && typeof railNav.scrollTop === 'number') {
			partial.rail = railNav.scrollTop;
		}
// @menu end capture-scroll
// @menu begin scroll-targets
		var specs = [
			{ id: 'f50-sidebar-nav', key: 'side', sel: '.f50-nav-item.is-active' },
			{ id: 'f50-rail-nav',    key: 'rail', sel: '.f50-rail-btn.is-active' }
		];
// @menu end scroll-targets
// @menu begin bind-scroll
		bindOne('f50-rail-nav', 'rail');
// @menu end bind-scroll
// @menu begin restore-rail
				var rail = document.getElementById('f50-rail-nav');
				if (rail && !rail.firstChild && cached.railHtml) {
					rail.innerHTML = cached.railHtml;
				}
// @menu end restore-rail
// @menu begin restore-badges
			this.applySmsUnread(this._smsUnreadTotal || 0);
			this.applyAddonUpdates(this._addonUpdateCount || 0);
// @menu end restore-badges
// @menu begin drawer-open
		['f50-mobile-open', 'f50-tablet-open', 'f50-mobile-more'].forEach(function (id) {
			var b = document.getElementById(id);
			if (b) b.setAttribute('aria-expanded', 'true');
		});
// @menu end drawer-open
// @menu begin drawer-close
			['f50-mobile-open', 'f50-tablet-open', 'f50-mobile-more'].forEach(function (id) {
				var b = document.getElementById(id);
				if (b) b.setAttribute('aria-expanded', 'false');
			});
// @menu end drawer-close
// @menu begin drawer-bind
		['f50-mobile-open', 'f50-tablet-open'].forEach(function (id) {
			var btn = document.getElementById(id);
			if (btn) btn.addEventListener('click', function () { self.openNavDrawer(btn); });
		});
// @menu end drawer-bind
// @menu begin keyboard-input
				if (ev.isComposing || ev.keyCode === 229) return;
// @menu end keyboard-input
