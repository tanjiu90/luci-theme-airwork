// @menu begin action-policy
	/* Unify native .cbi-page-actions and OpenClash form Commit/Apply footers into parent card bottom (zero detached bars) */
// @menu end action-policy
// @menu omit sticky-form
// @menu omit sticky-proxy
// @menu begin subscription-address
		var address = lines[0];
		if (!/^https?:\/\/[^/]/i.test(address) || /[\s\\]/.test(address)) return '订阅链接已隐藏';
		try {
			// Never display userinfo, paths, query parameters or unparsed fragments.
			return new URL(address).hostname || '订阅链接已隐藏';
		} catch (e) {
			return '订阅链接已隐藏';
		}
// @menu end subscription-address
// @menu omit dialog-sizing
// @menu begin mask-source
			var oldMask = td.querySelector('.f50-oc-sub-mask');
			if (oldMask && oldMask._f50Raw === ta) {
				var existPill = td.querySelector('.f50-oc-sub-pill');
				var nextMask = self.formatSubUrlMask(ta.value);
				if (existPill && existPill.textContent !== nextMask) existPill.textContent = nextMask;
				continue;
			}
			if (oldMask) oldMask.remove();
			var maskWrap = document.createElement('div');
			maskWrap.className = 'f50-oc-sub-mask';
			maskWrap._f50Raw = ta;
// @menu end mask-source
// @menu begin mask-toggle
				var setRevealed = function (show) {
					if (!show && document.activeElement === textareaEl) btnEl.focus();
					cell.classList.toggle('is-revealed', show);
					btnEl.setAttribute('aria-pressed', show ? 'true' : 'false');
					textareaEl.hidden = !show;
					textareaEl.inert = !show;
				};
				setRevealed(false);
				btnEl.addEventListener('click', function (ev) {
					ev.preventDefault();
					ev.stopPropagation();
					setRevealed(!cell.classList.contains('is-revealed'));
// @menu end mask-toggle
// @menu begin table-alignment
				var isLeftText = (tbl.id === 'packages' && th.classList.contains('col-10'))
					|| (page === 'admin-status-routesj' || page === 'admin-status-routes'
					|| txt === '命令' || txt === 'Command' || txt === '匹配规则' || txt === 'Match' || txt.indexOf('源区域') === 0 || hasRichMultiLine);
// @menu end table-alignment
// @menu begin service-title
			if (subhub) {
				var previous = subhub.querySelector('[aria-current="page"]');
				var links = subhub.querySelectorAll ? subhub.querySelectorAll('.f50-subhub-link[data-ts-tab]') : [];
				for (var i = 0; i < links.length; i++) {
					var isAct = links[i].getAttribute('data-ts-tab') === key;
					if (links[i].classList) links[i].classList.toggle('is-active', isAct);
					if (isAct) {
						links[i].setAttribute('aria-current', 'page');
						activeLabel = links[i].textContent || activeLabel;
					} else if (links[i].removeAttribute) {
						links[i].removeAttribute('aria-current');
					}
				}
				if (previous !== subhub.querySelector('[aria-current="page"]')) revealSubpage(subhub);
			}
			setPageTitle('Tailscale', activeLabel);
// @menu end service-title
// @menu begin firewall-category
			if (/mangle|raw|helper|synflood|reject|drop|accept|trace|mark|qos|flow|vowifi/.test(n)) return 'helper';
// @menu end firewall-category
