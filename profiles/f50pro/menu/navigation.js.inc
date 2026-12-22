// @menu begin hidden-sections
				if (HIDDEN_HARDWARE_ROUTES[rel1]) return;
// @menu end hidden-sections
// @menu begin hidden-routes
				if (HIDDEN_HARDWARE_ROUTES[rel2]) return;
// @menu end hidden-routes
// @menu begin mode-switch
		if (modeUl) modeUl.style.display = modeUl.children.length > 1 ? '' : 'none';
// @menu end mode-switch
// @menu begin module-state
		var hasKeysAddon = !!live.map['system/f50pro-keys'];
		var claimed = {};
// @menu end module-state
// @menu begin shortcut-visibility
				if (rdef.hideWhenKeysInstalled && hasKeysAddon) {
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
// @menu begin module-options
				rail: !!mdef.rail,
// @menu end module-options
// @menu begin palette-actions
		// About is a local action, not a LuCI route. Keep the current form and tab intact.
		var about = document.getElementById('f50-about-template');
		var openAbout = null;
		if (about && about.content && window.F50UI && typeof window.F50UI.openModal === 'function') {
			openAbout = function () {
				window.F50UI.openModal({
					title: '关于 F50 Pro',
					size: 'sm',
					body: about.content.cloneNode(true)
				});
			};
			cmdk.push({
				title: '关于 F50 Pro', groupLabel: '系统管理', action: openAbout,
				keywords: 'about 版本 系统信息 OpenWrt LuCI 字体 MiSans'
			});
		}

		// Add theme actions to Command Palette
		cmdk.push(
			{ title: '切换主题：浅色模式（默认）', groupLabel: '外观', theme: 'light', keywords: 'theme light 浅色 白天' },
			{ title: '切换主题：暗夜模式',         groupLabel: '外观', theme: 'dark',  keywords: 'theme dark 暗色 深色' },
			{ title: '切换主题：跟随系统',         groupLabel: '外观', theme: 'system', keywords: 'theme system auto 自动' }
		);
// @menu end palette-actions
// @menu omit compact-label
// @menu begin rail-target
		var railNav = document.getElementById('f50-rail-nav');
// @menu end rail-target
// @menu begin rail-position
			if (userScrolled.rail && railNav && railNav.children && railNav.children.length > 0 && typeof railNav.scrollTop === 'number') {
				liveSnap.rail = railNav.scrollTop;
			}
// @menu end rail-position
// @menu begin quick-navigation
			var quickRoutes = [
				['modem/sim', '切换 SIM'],
				['modem/traffic', '流量用量'],
				['services/openclash/config-subscribe', '配置订阅'],
				['network/f50pro-vowifi', 'VoWiFi'],
				['network/diagnostics', '网络测试']
			];

			// 2. Render tablet icon rail (768–1023px)
			if (railNav) {
				railNav.innerHTML = '';
				modules.filter(function (m) { return m.rail; }).forEach(function (m) {
					var a = document.createElement('a');
					a.className = 'f50-rail-btn' + (m.active ? ' is-active' : '');
					a.href = m.href;
					a.setAttribute('data-mod', m.id);
					a.title = m.label;
					a.setAttribute('aria-label', m.label);
					if (m.active) a.setAttribute('aria-current', 'page');
					a.innerHTML = ICONS[m.icon] || ICONS.system;
					railNav.appendChild(a);
				});
			}
// @menu end quick-navigation
// @menu begin subpages
		// 3. Render L2 Sub-Hub Bar (.f50-subhub) — hide on standalone or single-leaf module!
		var subhub = document.getElementById('f50-subhub');
		var showAbout = activeModule && activeModule.id === 'sys' && openAbout;
		var showSubpages = subhub && activeModule && !activeModule.standalone &&
			(activeModule.items.length > 1 || showAbout);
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
			if (!subhub.dataset.f50OverflowBound) {
				subhub.dataset.f50OverflowBound = '1';
				subhub.addEventListener('scroll', syncSubhubOverflow, { passive: true });
				if (typeof window.ResizeObserver === 'function') new window.ResizeObserver(fitSubhub).observe(subhub);
				else window.addEventListener('resize', fitSubhub);
			}
			if (showSubpages) {
				subhub.innerHTML = '';
				activeModule.items.forEach(function (it, index) {
					var a = document.createElement('a');
					a.className = 'f50-subhub-link' + (it.active ? ' is-active' : '');
					a.href = it.href;
					a.textContent = it.label;
					if (it.rel) a.setAttribute('data-rel', it.rel);
					if (it.active) a.setAttribute('aria-current', 'page');
					subhub.appendChild(a);
					if (showAbout && index === 0) {
						var btn = document.createElement('button');
						btn.type = 'button';
						btn.id = 'f50-about-open';
						btn.className = 'f50-subhub-link';
						btn.setAttribute('aria-haspopup', 'dialog');
						btn.textContent = '关于';
						btn.addEventListener('click', openAbout);
						subhub.appendChild(btn);
					}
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
		var homeTarget = modules.find(function (m) { return m.id === 'overview'; }) || modules[0];
		this.setHomeLinks(homeTarget && homeTarget.href);
		this.syncHomeShortcuts(modules);
		var mobileTabs = [
			['overview', '总览'], ['wifi', 'Wi-Fi'], ['sms', '短信', 'modem/sms'],
			['openclash', '代理'], ['sim', 'SIM'], ['netcfg', '网络'], ['monitor', '诊断']
		];
		var moreLabel = '更多';
// @menu end mobile-tabs
// @menu begin page-title
		if (activeModule) setPageTitle(activeModule.label, activeItem && activeItem.label, activeModule.domain);
// @menu end page-title
// @menu begin cache-fields
				sideHtml: sideNav ? sideNav.innerHTML : '',
				railHtml: railNav ? railNav.innerHTML : ''
// @menu end cache-fields
// @menu begin refresh-badges
		this.applySmsUnread(this._smsUnreadTotal || 0);
		this.applyAddonUpdates(this._addonUpdateCount || 0);
// @menu end refresh-badges
