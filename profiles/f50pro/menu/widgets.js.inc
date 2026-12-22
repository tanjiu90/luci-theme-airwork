// @menu begin init-disclosures

		this.initDisclosures(page);
// @menu end init-disclosures
// @menu omit table-scroll
// @menu omit track-table
// @menu begin text-lists
		// The native text-list "+" is a div. Keep LuCI's click, drag and
		// validation handlers, and leave custom choice popups alone.
		var enhanceTextLists = function (root) {
			var inputs = root.querySelectorAll('.cbi-dynlist > .add-item > input.cbi-input-text');
			for (var i = 0; i < inputs.length; i++) {
				var input = inputs[i], button = input.nextElementSibling;
				if (!button || !button.classList.contains('cbi-button-add') || button.dataset.f50Add) continue;
				button.dataset.f50Add = '1';
				var ntp = page === 'admin-system-system' && input.closest('[data-tab="timesync"]');
				var hint = ntp ? '添加 NTP 服务器' : '添加新条目';
				if (!input.placeholder) input.placeholder = hint;
				if (!input.hasAttribute('aria-label') && !(input.labels && input.labels.length))
					input.setAttribute('aria-label', input.placeholder);
				button.setAttribute('aria-label', hint);
				if (button.tagName === 'DIV') {
					button.setAttribute('role', 'button');
					button.tabIndex = input.disabled ? -1 : 0;
					button.addEventListener('keydown', function (ev) {
						if (ev.key !== 'Enter' && ev.key !== ' ') return;
						ev.preventDefault();
						this.click();
						this.previousElementSibling.focus();
					});
				}
			}
		};
// @menu end text-lists
// @menu begin init-text-lists
			enhanceTextLists(document);
// @menu end init-text-lists
// @menu begin dropdown-widgets
						if (node && node.isConnected !== false) {
							window.F50UI.enhanceDropdowns(node);
							enhanceTextLists(node);
						}
// @menu end dropdown-widgets
// @menu begin redock-widgets
						if (page.indexOf('admin-status-realtime') === 0) self.enhanceRealtimeHeader();
// @menu end redock-widgets
// @menu begin widget-selector
				if (tag === 'SELECT' || (cls && (cls.contains('cbi-dropdown') || cls.contains('cbi-dynlist')))) return true;
				return typeof n.querySelector === 'function' && !!n.querySelector('select, .cbi-dropdown, .cbi-dynlist');
// @menu end widget-selector
// @menu omit table-state
// @menu omit table-redraw
// @menu omit wrap-tables
// @menu begin palette-modal
					// Let the palette return focus to its opener before opening another dialog.
					if (it.action) {
						if (dlg && dlg.open) dlg.addEventListener('close', it.action, { once: true });
						else it.action();
					}
// @menu end palette-modal
