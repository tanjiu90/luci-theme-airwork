// @menu begin telemetry
	/* Zero steady-state polling: paint from 30s session cache or single one-shot fetch,
	 * and accept passive updates via window 'f50:telemetry' events from active views. */
	initTelemetryPill: function () {
		var pill = document.getElementById('f50-live-pill');
		var textEl = document.getElementById('f50-live-pill-text');
		if (!pill || !textEl) return;

		var curRep = null;
		var curVw = null;
		var repAt = null, vwAt = null;
		var ttl = 30000, expiryTimer = null;
		var fresh = function (at, now) {
			return typeof at === 'number' && at <= now && now - at < ttl;
		};

		var sanitizeRep = function (rep) {
			if (!rep || rep.ok !== 1) return null;
			return {
				ok: 1,
				route_mode: (typeof rep.route_mode === 'string') ? rep.route_mode : '',
				repeater_mode: (typeof rep.repeater_mode === 'string') ? rep.repeater_mode : '',
				default_route: { dev: (rep.default_route && typeof rep.default_route.dev === 'string') ? rep.default_route.dev : '' },
				wwan: { up: rep.wwan ? !!rep.wwan.up : rep.repeater_mode === 'connected' },
				uplink_guard: { blocked: (rep.uplink_guard && typeof rep.uplink_guard.blocked === 'string') ? rep.uplink_guard.blocked : '' },
				wan: { up: !!(rep.wan && rep.wan.up) },
				sta: { ssid: (rep.sta && typeof rep.sta.ssid === 'string') ? rep.sta.ssid : '', connected: !!(rep.sta && rep.sta.connected) }
			};
		};
		var sanitizeVw = function (vw) {
			if (!vw || !vw.ok) return null;
			var slots = (vw.runtime && vw.runtime.slots) || {};
			var s0 = slots.slot0 || {}, s1 = slots.slot1 || {};
			return {
				ok: 1,
				running: !!vw.running,
				stale: !!vw.stale,
				runtime: {
					slots: {
						slot0: { registered: !!(s0.registered || s0.status === 'registered') },
						slot1: { registered: !!(s1.registered || s1.status === 'registered') }
					}
				}
			};
		};

		var paint = function () {
			var now = Date.now();
			var repFresh = fresh(repAt, now);
			var vwFresh = fresh(vwAt, now);
			var parts = [];
			var cls = 'f50-live-pill';
			if (curRep && repFresh) {
				var defDev = curRep.default_route ? String(curRep.default_route.dev || '') : '';
				var wifiDev = defDev && (defDev.indexOf('phy') === 0 || defDev.indexOf('wlan') === 0);
				var blocked = curRep.uplink_guard.blocked;
				if (wifiDev && curRep.sta.connected && curRep.wwan.up && blocked !== 'wifi' && blocked !== 'other') {
					parts.push('Wi-Fi 中继' + (curRep.sta && curRep.sta.ssid ? (' · ' + curRep.sta.ssid) : ''));
					cls += ' is-info';
				} else if (/^(sipa|wwan)/.test(defDev) && curRep.wan.up && blocked !== 'cellular' && blocked !== 'other') {
					parts.push('蜂窝已连接');
					cls += ' is-info';
				} else {
					parts.push('上游待确认');
					cls += ' is-warn';
				}
			} else {
				parts.push('上游待确认');
				cls += ' is-warn';
			}
			if (curVw && curVw.running && !curVw.stale && curVw.runtime && curVw.runtime.slots) {
				var s0 = curVw.runtime.slots.slot0, s1 = curVw.runtime.slots.slot1;
				if ((s0 && s0.registered) || (s1 && s1.registered)) {
					parts.push(vwFresh ? 'VoWiFi' : '通话注册待确认');
				}
			}
			pill.className = cls;
			textEl.textContent = parts.join(' · ');
			// Expire idle pages without creating a recurring RPC poll.
			if (expiryTimer != null && window.clearTimeout) window.clearTimeout(expiryTimer);
			var next = Math.min(repFresh ? repAt + ttl : Infinity, vwFresh ? vwAt + ttl : Infinity);
			expiryTimer = isFinite(next) ? window.setTimeout(paint, next - now) : null;
		};

		var saveAndPaint = function () {
			try {
				sessionStorage.setItem('f50v3.telemetry', JSON.stringify({ repAt: repAt, vwAt: vwAt, rep: curRep, vw: curVw }));
			} catch (e) {}
			paint();
		};
		var update = function (rep, vw) {
			if (rep !== undefined) {
				curRep = sanitizeRep(rep);
				repAt = curRep ? Date.now() : null;
			}
			if (vw !== undefined) {
				curVw = sanitizeVw(vw);
				vwAt = curVw ? Date.now() : null;
			}
			saveAndPaint();
		};
		window.addEventListener('f50:telemetry', function (ev) {
			var d = ev && ev.detail;
			if (!d) return;
			update(
				Object.prototype.hasOwnProperty.call(d, 'repeater') ? d.repeater : undefined,
				Object.prototype.hasOwnProperty.call(d, 'vowifi') ? d.vowifi : undefined
			);
		});

		try {
			var cached = JSON.parse(sessionStorage.getItem('f50v3.telemetry') || 'null');
			if (cached) {
				// Legacy cache timestamps covered both sources and cannot establish freshness.
				curRep = sanitizeRep(cached.rep);
				curVw = sanitizeVw(cached.vw);
				if (curRep && fresh(cached.repAt, Date.now())) repAt = cached.repAt;
				if (curVw && fresh(cached.vwAt, Date.now())) vwAt = cached.vwAt;
			}
		} catch (e) {}
		saveAndPaint();

		// Each missing source may finish separately. An intervening view update wins.
		var nextAttempt = 0;
		var readMissing = function () {
			if (document.hidden) return;
			var now = Date.now();
			if (now < nextAttempt || (fresh(repAt, now) && fresh(vwAt, now))) return;
			nextAttempt = now + 10000;
			if (!fresh(repAt, now)) {
				var prevRep = repAt;
				callRepeaterStatus().catch(function () { return null; }).then(function (rep) {
					if (prevRep === repAt) update(rep || null, undefined);
				});
			}
			if (!fresh(vwAt, now)) {
				var prevVw = vwAt;
				callVowifiStatus().catch(function () { return null; }).then(function (vw) {
					if (prevVw === vwAt) update(undefined, vw || null);
				});
			}
		};
		window.setTimeout(readMissing, 450);
		// Static forms do not publish telemetry. Revalidate on use after expiry,
		// without polling idle tabs or re-requesting either still-fresh source.
		['pointerdown', 'keydown', 'wheel'].forEach(function (name) {
			window.addEventListener(name, readMissing, { passive: true });
		});
		if (document.addEventListener) document.addEventListener('visibilitychange', function () {
			if (!document.hidden) { paint(); readMissing(); }
		});
	},

	applySmsUnread: function (total) {
		var count = parseInt(total, 10);
		if (!(count > 0)) count = 0;
		this._smsUnreadTotal = count;
		var label = count > 99 ? '99+' : String(count);
		var targets = document.querySelectorAll(
			'#f50-rail-nav [data-mod="sms"], #f50-sidebar-nav [data-mod="sms"], #f50-drawer-nav [data-mod="sms"], #f50-mobile-tabbar [data-mod="sms"]'
		);
		for (var i = 0; i < targets.length; i++) {
			var el = targets[i];
			var old = el.querySelector('.f50-nav-badge');
			if (count > 0) {
				el.classList.add('has-unread');
				if (!old) {
					old = document.createElement('span');
					old.className = 'f50-nav-badge';
					el.appendChild(old);
				}
				old.textContent = label;
				old.setAttribute('aria-label', count + ' 条未读短信');
			} else {
				el.classList.remove('has-unread');
				if (old) old.remove();
			}
		}
		var baseTitle = this._baseTitle || (document.title || '').replace(/^\(\d+\+?\)\s*/, '');
		if (baseTitle) {
			document.title = count > 0 ? ('(' + label + ') ' + baseTitle) : baseTitle;
		}
	},

	initSmsUnreadBadge: function () {
		var self = this;
		window.addEventListener('f50:sms-unread', function (ev) {
			var d = ev && ev.detail;
			if (!d || typeof d.total !== 'number') return;
			self.applySmsUnread(d.total);
		});
		try {
			var cached = JSON.parse(sessionStorage.getItem('f50v3.sms.unread') || 'null');
			if (cached && cached.at && (Date.now() - cached.at) < 15000 && typeof cached.total === 'number') {
				self.applySmsUnread(cached.total);
				return;
			}
		} catch (e) {}
		// One-shot initial SMS unread count read (zero recurring timer polling)
		window.setTimeout(function () {
			if (document.hidden || !callSmsHead) return;
			Promise.all([
				Promise.resolve(callSmsHead('0')).catch(function () { return null; }),
				Promise.resolve(callSmsHead('1')).catch(function () { return null; })
			]).then(function (heads) {
				var bySlot = { '0': 0, '1': 0 };
				if (heads[0] && typeof heads[0].unread === 'number') bySlot['0'] = Math.max(0, heads[0].unread);
				if (heads[1] && typeof heads[1].unread === 'number') bySlot['1'] = Math.max(0, heads[1].unread);
				var total = bySlot['0'] + bySlot['1'];
				self.applySmsUnread(total);
				try {
					sessionStorage.setItem('f50v3.sms.unread', JSON.stringify({ at: Date.now(), total: total, bySlot: bySlot }));
				} catch (e) {}
			}).catch(function () {});
		}, 600);
	},

	applyAddonUpdates: function (total) {
		var count = parseInt(total, 10);
		if (!(count > 0)) count = 0;
		this._addonUpdateCount = count;
		var label = count > 99 ? '99+' : String(count);
		var targets = document.querySelectorAll(
			'#f50-rail-nav [data-mod="hw"], #f50-sidebar-nav [data-mod="hw"], #f50-drawer-nav [data-mod="hw"], #f50-subhub [data-rel="system/f50pro-addons"]'
		);
		for (var i = 0; i < targets.length; i++) {
			var el = targets[i];
			var old = el.querySelector('.f50-nav-badge');
			if (count > 0) {
				el.classList.add('has-updates');
				if (!old) {
					old = document.createElement('span');
					old.className = 'f50-nav-badge';
					el.appendChild(old);
				}
				old.textContent = label;
				old.setAttribute('aria-label', count + ' 项扩展可更新');
			} else {
				el.classList.remove('has-updates');
				if (old) old.remove();
			}
		}
	},

	initAddonUpdateBadge: function () {
		var self = this;
		window.addEventListener('f50:addon-updates', function (ev) {
			var d = ev && ev.detail;
			if (!d || typeof d.count !== 'number') return;
			self.applyAddonUpdates(d.count);
		});
		try {
			var cached = JSON.parse(sessionStorage.getItem('f50v3.addon.updates') || 'null');
			if (cached && cached.at && (Date.now() - cached.at) < 60000 && typeof cached.count === 'number') {
				self.applyAddonUpdates(cached.count);
				return;
			}
		} catch (e) {}
		// The store publishes a fresh count based on installed versions. Its
		// cached background check may predate a locally installed update.
		if (document.body.dataset.page === 'admin-system-f50pro-addons') return;
		// One-shot initial addon update count read from cached store state (zero recurring timer polling)
		window.setTimeout(function () {
			if (document.hidden || !callAddonBadge) return;
			Promise.resolve(callAddonBadge()).then(function (res) {
				if (!res || typeof res.updatable_count !== 'number') return;
				var n = res.updatable_count > 0 ? Math.floor(res.updatable_count) : 0;
				self.applyAddonUpdates(n);
				try {
					sessionStorage.setItem('f50v3.addon.updates', JSON.stringify({ at: Date.now(), count: n, tag: res.release_tag || '' }));
				} catch (e) {}
			}).catch(function () {});
		}, 800);
	}
// @menu end telemetry
