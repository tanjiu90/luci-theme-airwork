/* ==========================================================================
 * Airwork Shared UI Runtime (v2.0.0)
 * Supports:
 * - AirworkUI.openModal(opts):  Centered 28px <dialog> (440 / 560 / 680px)
 * - AirworkUI.openDrawer(opts): Right Slide-over 24px <dialog> (560 / 720px; <768px full screen)
 * - AirworkUI.confirm(opts):    Accessible confirmation <dialog> replacing window.confirm()
 * - AirworkUI.toast(msg, opts): Top-right non-intrusive status stack
 * - AirworkUI.isOpen():         Active overlay gate for Ctrl+K & nav drawers
 *
 * Top-Layer Safety:
 * Automatically yields open non-busy <dialog> overlays if LuCI activates
 * body.modal-overlay-active (#modal_overlay for session timeout / rollback),
 * preserving unsaved form DOM state and restoring cleanly once dismissed.
 * ========================================================================== */
(function (global) {
  'use strict';
  if (global.AirworkUI) return;

  var toastRoot = null;
  var modalSeq = 0;
  var openModalCount = 0;
  var activeModals = [];
  var luciOverlayObserver = null;
  var activeHoverSelect = null;
  var selectSeq = 0;
  var hoverChevronSvg = '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4"/></svg>';
  var hoverCheckSvg = '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 8.5l3 3 6-6"/></svg>';

  function lockScroll() {
    openModalCount++;
    if (openModalCount === 1 && document.documentElement) {
      document.documentElement.classList.add('aw-modal-open');
    }
  }
  function unlockScroll() {
    openModalCount = Math.max(0, openModalCount - 1);
    if (openModalCount === 0 && document.documentElement) {
      document.documentElement.classList.remove('aw-modal-open');
    }
  }

  function syncWithLuciOverlay() {
    if (!document.body || !document.body.classList) return;
    var luciActive = document.body.classList.contains('modal-overlay-active');
    if (luciActive) {
      // Close transient navigation/command dialogs immediately so #modal_overlay is never obscured
      ['aw-cmdk', 'aw-drawer'].forEach(function (id) {
        var el = document.getElementById ? document.getElementById(id) : null;
        if (el && el.open && typeof el.close === 'function') {
          try { el.close('luci-overlay'); } catch (e) {}
        }
      });
      activeModals.forEach(function (entry) {
        if (entry.closing) return;
        entry.pendingRestore = false;
        if (!entry.yielded) {
          entry.yielded = true;
          entry.dlg.setAttribute('data-luci-yielded', '1');
          if (entry.dlg.open) {
            entry.pendingYieldCloses++;
            try { entry.dlg.close('luci-yield'); } catch (e) {}
          }
        }
      });
    } else {
      activeModals.forEach(function (entry) {
        if (entry.closing) return;
        if (entry.yielded) {
          entry.yielded = false;
          if (entry.dlg.removeAttribute) entry.dlg.removeAttribute('data-luci-yielded');
          if (entry.pendingYieldCloses > 0) {
            // Wait until the queued async 'close' event from luci-yield is consumed before restoring
            entry.pendingRestore = true;
          } else if (entry.dlg.isConnected && !entry.dlg.open) {
            try { entry.dlg.showModal(); } catch (e) {}
          }
        }
      });
    }
  }

  function ensureLuciOverlayObserver() {
    if (luciOverlayObserver || typeof MutationObserver !== 'function' || !document.body) return;
    try {
      luciOverlayObserver = new MutationObserver(syncWithLuciOverlay);
      luciOverlayObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      syncWithLuciOverlay();
    } catch (e) {}
  }

  // Install observer eagerly so #aw-drawer and #aw-cmdk are also protected before any openModal() call
  if (document.body) {
    ensureLuciOverlayObserver();
  } else if (document.addEventListener) {
    document.addEventListener('DOMContentLoaded', ensureLuciOverlayObserver, { once: true });
  }

  function ensureToastRoot() {
    if (toastRoot && toastRoot.isConnected) return toastRoot;
    toastRoot = document.createElement('div');
    toastRoot.className = 'aw-toast-stack';
    toastRoot.setAttribute('aria-live', 'polite');
    toastRoot.setAttribute('aria-atomic', 'false');
    document.body.appendChild(toastRoot);
    return toastRoot;
  }

  function toast(message, opts) {
    opts = opts || {};
    var type = opts.type || 'info'; // info | success | warn | error | busy
    var timeout = opts.timeout === undefined ? (type === 'busy' ? 0 : (type === 'error' ? 5200 : 3400)) : opts.timeout;
    var stack = ensureToastRoot();
    var el = document.createElement('div');
    el.className = 'aw-toast aw-toast--' + type;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');

    var dot = document.createElement('span');
    dot.className = 'aw-toast-ico';
    dot.setAttribute('aria-hidden', 'true');

    var body = document.createElement('div');
    body.className = 'aw-toast-body';
    body.textContent = String(message == null ? '' : message);

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'aw-toast-close';
    closeBtn.setAttribute('aria-label', '关闭提示');
    closeBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

    el.appendChild(dot);
    el.appendChild(body);
    el.appendChild(closeBtn);
    stack.appendChild(el);

    var timer = null;
    var closed = false;
    function dismiss() {
      if (closed) return;
      closed = true;
      if (timer) clearTimeout(timer);
      el.classList.add('is-leaving');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 180);
    }
    closeBtn.addEventListener('click', dismiss);
    var curTimeout = timeout;
    var curType = type;
    if (curTimeout > 0) timer = setTimeout(dismiss, curTimeout);

    return {
      update: function (nextMsg, nextType, nextTimeout) {
        if (closed) return;
        body.textContent = String(nextMsg == null ? '' : nextMsg);
        var prevType = curType;
        if (nextType) {
          curType = nextType;
          el.className = 'aw-toast aw-toast--' + nextType;
          el.setAttribute('role', nextType === 'error' ? 'alert' : 'status');
        }
        // v2.2.46: nextTimeout 0/null = never auto-dismiss. If omitted, recompute only when the
        // type actually changes (busy -> success gets 3400ms); otherwise keep the current timeout
        // so explicit timeout:0 (sticky) or custom timeouts survive text-only updates.
        if (nextTimeout !== undefined) {
          curTimeout = nextTimeout;
        } else if (nextType && nextType !== prevType) {
          curTimeout = curType === 'busy' ? 0 : (curType === 'error' ? 5200 : 3400);
        }
        if (timer) clearTimeout(timer);
        timer = null;
        if (curTimeout > 0) timer = setTimeout(dismiss, curTimeout);
      },
      close: dismiss
    };
  }

  function pointerOutside(ev, dlg) {
    if (!dlg.getBoundingClientRect) return false;
    var r = dlg.getBoundingClientRect();
    return ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom;
  }

  function openSurface(opts, mode) {
    opts = opts || {};
    ensureLuciOverlayObserver();
    var isDrawer = (mode === 'drawer');
    var id = 'aw-' + (isDrawer ? 'drawer-' : 'modal-') + (++modalSeq);
    var titleId = id + '-title';
    var warnId = id + '-dirty-warn';
    var size = opts.size || 'md';

    var dlg = document.createElement('dialog');
    dlg.className = (isDrawer ? 'aw-dialog aw-right-drawer aw-right-drawer--' : 'aw-dialog aw-dialog--') + size;
    dlg.id = id;
    dlg.setAttribute('aria-labelledby', titleId);

    var shell = document.createElement('div');
    shell.className = 'aw-dialog-shell';

    // Header
    var header = document.createElement('div');
    header.className = 'aw-dialog-head';
    var headText = document.createElement('div');
    headText.className = 'aw-dialog-head-copy';
    var h1 = document.createElement('h1');
    h1.id = titleId;
    h1.className = 'aw-dialog-title';
    h1.textContent = opts.title || '';
    headText.appendChild(h1);
    if (opts.subtitle) {
      var sub = document.createElement('p');
      sub.className = 'aw-dialog-sub';
      sub.textContent = opts.subtitle;
      headText.appendChild(sub);
    }

    var closeX = document.createElement('button');
    closeX.type = 'button';
    closeX.className = 'aw-icon-btn aw-dialog-x';
    closeX.setAttribute('aria-label', '关闭窗口');
    closeX.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
    header.appendChild(headText);
    header.appendChild(closeX);

    // Inline Notice Slot (keeps validation/RPC errors inside top-layer, never hidden behind backdrop)
    var noticeEl = document.createElement('div');
    noticeEl.className = 'aw-dialog-notice';
    noticeEl.hidden = true;
    noticeEl.setAttribute('role', 'status');

    // Body
    var bodyWrap = document.createElement('div');
    bodyWrap.className = 'aw-dialog-body';

    // Dirty-guard inline banner
    var dirtyBar = document.createElement('div');
    dirtyBar.className = 'aw-dialog-dirty';
    dirtyBar.id = warnId;
    dirtyBar.hidden = true;
    var dirtyText = document.createElement('span');
    dirtyText.textContent = '表单包含未保存修改，确定放弃吗？';
    var discardBtn = document.createElement('button');
    discardBtn.type = 'button';
    discardBtn.className = 'aw-btn aw-btn--danger aw-btn--sm';
    discardBtn.setAttribute('aria-describedby', warnId);
    discardBtn.textContent = '放弃修改';
    var keepBtn = document.createElement('button');
    keepBtn.type = 'button';
    keepBtn.className = 'aw-btn aw-btn--sm';
    keepBtn.textContent = '继续编辑';
    dirtyBar.appendChild(dirtyText);
    var dirtyBtns = document.createElement('div');
    dirtyBtns.className = 'aw-actions';
    dirtyBtns.appendChild(discardBtn);
    dirtyBtns.appendChild(keepBtn);
    dirtyBar.appendChild(dirtyBtns);

    // Footer
    var footer = document.createElement('div');
    footer.className = 'aw-dialog-foot';
    var footLeft = document.createElement('div');
    footLeft.className = 'aw-dialog-foot-left';
    var footRight = document.createElement('div');
    footRight.className = 'aw-dialog-foot-right';
    footer.appendChild(footLeft);
    footer.appendChild(footRight);

    shell.appendChild(header);
    shell.appendChild(noticeEl);
    shell.appendChild(bodyWrap);
    shell.appendChild(dirtyBar);
    if (opts.footerLeft || opts.footerRight) {
      shell.appendChild(footer);
    }
    dlg.appendChild(shell);

    var closingForce = false;
    var closeReason = '';
    var isBusy = false;
    var entry = { dlg: dlg, yielded: false, closing: false, pendingYieldCloses: 0, pendingRestore: false };

    function appendNodes(target, nodes) {
      if (!nodes) return;
      if (Array.isArray(nodes)) {
        nodes.forEach(function (n) { if (n) target.appendChild(typeof n === 'string' ? document.createTextNode(n) : n); });
      } else {
        target.appendChild(typeof nodes === 'string' ? document.createTextNode(nodes) : nodes);
      }
    }

    var ctx = {
      dialog: dlg,
      bodyEl: bodyWrap,
      noticeEl: noticeEl,
      footLeftEl: footLeft,
      footRightEl: footRight,
      setBody: function (nodes) {
        bodyWrap.innerHTML = '';
        appendNodes(bodyWrap, nodes);
      },
      setTitle: function (t) { h1.textContent = t; },
      setNotice: function (msg, type) {
        if (!msg) {
          noticeEl.hidden = true;
          noticeEl.textContent = '';
          return;
        }
        var t = type || 'info';
        noticeEl.className = 'aw-dialog-notice aw-dialog-notice--' + t;
        noticeEl.setAttribute('role', t === 'error' ? 'alert' : 'status');
        noticeEl.textContent = String(msg);
        noticeEl.hidden = false;
      },
      setBusy: function (busy) {
        isBusy = !!busy;
        closeX.disabled = isBusy;
        discardBtn.disabled = isBusy;
        keepBtn.disabled = isBusy;
        if (isBusy) dirtyBar.hidden = true;
        bodyWrap.inert = isBusy;
        dlg.classList.toggle('is-busy', isBusy);
      },
      close: function (reason) {
        closingForce = true;
        entry.closing = true;
        entry.yielded = false;
        entry.pendingRestore = false;
        closeReason = reason || 'api';
        if (dlg.open) {
          entry.pendingYieldCloses = 0;
          dlg.close(closeReason);
        } else {
          teardown(closeReason);
        }
      },
      requestClose: function (reason) {
        if (isBusy) return false;
        if (!closingForce && typeof opts.isDirty === 'function' && opts.isDirty()) {
          dirtyBar.hidden = false;
          keepBtn.focus();
          return false;
        }
        ctx.close(reason || 'cancel');
        return true;
      }
    };

    var content = typeof opts.body === 'function' ? opts.body(ctx) : opts.body;
    appendNodes(bodyWrap, content);
    appendNodes(footLeft, typeof opts.footerLeft === 'function' ? opts.footerLeft(ctx) : opts.footerLeft);
    appendNodes(footRight, typeof opts.footerRight === 'function' ? opts.footerRight(ctx) : opts.footerRight);

    closeX.addEventListener('click', function () { ctx.requestClose('close-btn'); });
    discardBtn.addEventListener('click', function () { if (!isBusy) ctx.close('discard'); });
    keepBtn.addEventListener('click', function () { if (!isBusy) dirtyBar.hidden = true; });

    dlg.addEventListener('cancel', function (ev) {
      if (isBusy) {
        if (ev.cancelable) ev.preventDefault();
        return;
      }
      if (!closingForce && typeof opts.isDirty === 'function' && opts.isDirty()) {
        if (ev.cancelable) ev.preventDefault();
        dirtyBar.hidden = false;
        keepBtn.focus();
      }
    });

    if (opts.closeOnBackdrop !== false) {
      var pressedOut = false;
      dlg.addEventListener('pointerdown', function (ev) {
        pressedOut = pointerOutside(ev, dlg);
      });
      dlg.addEventListener('pointerup', function (ev) {
        if (pressedOut && pointerOutside(ev, dlg)) {
          ctx.requestClose('backdrop');
        }
        pressedOut = false;
      });
    }

    var opener = document.activeElement;
    var tornDown = false;

    function teardown(rv) {
      if (tornDown) return;
      tornDown = true;
      var idx = activeModals.indexOf(entry);
      if (idx >= 0) activeModals.splice(idx, 1);
      unlockScroll();
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
      if (opener && opener.isConnected && typeof opener.focus === 'function') {
        try { opener.focus(); } catch (e) {}
      }
      if (typeof opts.onClose === 'function') opts.onClose(rv);
    }

    dlg.addEventListener('close', function () {
      if (!entry.closing && entry.pendingYieldCloses > 0) {
        entry.pendingYieldCloses--;
        if (entry.pendingRestore && !entry.yielded && !tornDown && dlg.isConnected && !dlg.open) {
          entry.pendingRestore = false;
          try { dlg.showModal(); } catch (e) {}
        }
        return;
      }
      var rv = closeReason || dlg.returnValue || '';
      dlg.returnValue = '';
      teardown(rv);
    });

    document.body.appendChild(dlg);
    activeModals.push(entry);
    lockScroll();

    if (document.body.classList && document.body.classList.contains('modal-overlay-active')) {
      entry.yielded = true;
      dlg.setAttribute('data-luci-yielded', '1');
    } else {
      dlg.showModal();
      var af = dlg.querySelector('[autofocus]');
      if (af && typeof af.focus === 'function') af.focus();
    }

    return ctx;
  }

  function openModal(opts) {
    return openSurface(opts, 'modal');
  }

  function openDrawer(opts) {
    return openSurface(opts, 'drawer');
  }

  function confirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var settled = false;
      function finish(val) {
        if (settled) return;
        settled = true;
        resolve(!!val);
      }

      var msgEl = document.createElement('div');
      msgEl.className = 'aw-confirm-msg';
      msgEl.textContent = opts.message || '';

      var bodyNodes = [msgEl];
      if (opts.note) {
        var noteEl = document.createElement('div');
        noteEl.className = 'aw-callout aw-callout--' + (opts.danger ? 'danger' : 'warn');
        noteEl.textContent = opts.note;
        bodyNodes.push(noteEl);
      }

      var cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'aw-btn';
      cancelBtn.textContent = opts.cancelText || '取消';
      if (opts.danger) cancelBtn.setAttribute('autofocus', '');

      var okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = 'aw-btn ' + (opts.danger ? 'aw-btn--danger-solid' : 'aw-btn--primary');
      okBtn.textContent = opts.okText || '确认';
      if (!opts.danger) okBtn.setAttribute('autofocus', '');

      var modal = openModal({
        title: opts.title || '请确认',
        subtitle: opts.subtitle || '',
        size: 'sm',
        body: bodyNodes,
        footerRight: [cancelBtn, okBtn],
        onClose: function () { finish(false); }
      });

      cancelBtn.addEventListener('click', function () { modal.close('cancel'); finish(false); });
      okBtn.addEventListener('click', function () { modal.close('confirm'); finish(true); });
    });
  }

  function hasClass(el, cls) {
    if (!el) return false;
    if (el.classList && typeof el.classList.contains === 'function') return el.classList.contains(cls);
    var c = el.className;
    if (typeof c !== 'string') return false;
    return (' ' + c + ' ').indexOf(' ' + cls + ' ') >= 0;
  }

  function findAncestor(el, pred) {
    var cur = el;
    while (cur && cur.nodeType === 1) {
      if (pred(cur)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  function focusNoScroll(el) {
    if (!el || typeof el.focus !== 'function') return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }

  function closeOpenCbiDropdowns(exceptEl) {
    if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return;
    var opened = document.querySelectorAll('.cbi-dropdown[open]');
    for (var i = 0; i < opened.length; i++) {
      var el = opened[i];
      if (exceptEl && el === exceptEl) continue;
      try {
        if (typeof CustomEvent === 'function' && typeof el.dispatchEvent === 'function') {
          el.dispatchEvent(new CustomEvent('cbi-dropdown-close', { bubbles: false }));
        } else {
          el.removeAttribute('open');
        }
      } catch (e) {}
    }
  }

  function shouldEnhanceSelect(selectEl, opts) {
    if (!selectEl || selectEl.tagName !== 'SELECT' || typeof document === 'undefined' || !selectEl.parentNode) return false;
    if (opts && opts.force) return true;
    if (selectEl.multiple || (typeof selectEl.size === 'number' && selectEl.size > 1)) return false;
    if (typeof selectEl.hasAttribute === 'function') {
      if (selectEl.hasAttribute('multiple') || selectEl.hasAttribute('data-aw-no-hsel')) return false;
      var sz = selectEl.getAttribute('size');
      if (sz && sz !== '0' && sz !== '1') return false;
    }
    var blocked = findAncestor(selectEl.parentNode, function (el) {
      return hasClass(el, 'cbi-dropdown')
        || hasClass(el, 'mud-sim-hero')
        || hasClass(el, 'mud-sim-pick')
        || hasClass(el, 'CodeMirror')
        || hasClass(el, 'cm-editor')
        || hasClass(el, 'aw-hsel');
    });
    return !blocked;
  }

  function hoverSelect(selectEl, opts) {
    opts = opts || {};
    if (selectEl && selectEl._awHoverSelect) {
      var existing = selectEl._awHoverSelect;
      var wrap = existing.wrap;
      var wrapLive = !!(wrap && wrap.parentNode && (!('isConnected' in wrap) || wrap.isConnected));
      var paired = wrapLive && (existing.overlay
        ? (typeof wrap.contains === 'function' ? wrap.contains(selectEl) : selectEl.parentNode === wrap)
        : (wrap.parentNode === selectEl.parentNode));
      if (paired) {
        if (existing.syncLabel) existing.syncLabel();
        return existing;
      }
      existing.destroy();
    }
    if (!shouldEnhanceSelect(selectEl, opts)) {
      return selectEl && selectEl._awHoverSelect ? selectEl._awHoverSelect : null;
    }

    var overlay = !!opts.overlay || selectEl.id === 'aw-rt-select';
    var wrapClass = opts.wrapClass || (selectEl.id === 'aw-rt-select' ? 'aw-hsel--rt' : '');
    var fullClasses = ['aw-select'];
    var autoFull = false;
    for (var fc = 0; fc < fullClasses.length; fc++) {
      if (hasClass(selectEl, fullClasses[fc])) { autoFull = true; break; }
    }

    var wrap = document.createElement('div');
    wrap.className = 'aw-hsel'
      + (overlay ? ' aw-hsel--overlay' : '')
      + (autoFull ? ' aw-hsel--full' : '')
      + (wrapClass ? (' ' + wrapClass) : '');

    if (!overlay && !wrapClass && selectEl.style && selectEl.style.width) {
      wrap.style.width = selectEl.style.width;
    }

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'aw-hsel-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');

    var lbl = document.createElement('span');
    lbl.className = 'aw-hsel-lbl';
    var chev = document.createElement('span');
    chev.className = 'aw-hsel-chev';
    chev.setAttribute('aria-hidden', 'true');
    chev.innerHTML = hoverChevronSvg;
    btn.appendChild(lbl);
    btn.appendChild(chev);

    var originalTabIndex = selectEl.getAttribute('tabindex');
    var originalAriaHidden = selectEl.getAttribute('aria-hidden');
    selectEl.setAttribute('tabindex', '-1');
    selectEl.setAttribute('aria-hidden', 'true');
    var parent = selectEl.parentNode;
    if (overlay) {
      selectEl.classList.add('aw-hsel-overlay');
      parent.insertBefore(wrap, selectEl);
      wrap.appendChild(selectEl);
      wrap.appendChild(btn);
    } else {
      selectEl.classList.add('aw-hsel-native');
      wrap.appendChild(btn);
      parent.insertBefore(wrap, selectEl.nextSibling);
    }

    var menu = document.createElement('div');
    menu.className = 'aw-hsel-menu';
    menu.id = 'aw-hsel-list-' + (++selectSeq);
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;
    var list = document.createElement('div');
    list.className = 'aw-hsel-list';
    menu.appendChild(list);

    // LuCI can build the select, its label and the row in separate detached fragments.
    function syncLabel() {
      var labelText = selectEl.getAttribute('aria-label') || '';
      var labelledBy = selectEl.getAttribute('aria-labelledby');
      if (labelledBy) {
        labelText = labelledBy.split(/\s+/).map(function (id) {
          var el = document.getElementById(id);
          return el ? el.textContent.trim() : '';
        }).filter(Boolean).join(' ') || labelText;
      }
      var label = selectEl.labels && selectEl.labels[0];
      if (!label && !labelText && selectEl.id && !('labels' in selectEl)) {
        try { label = document.querySelector('label[for="' + selectEl.id + '"]'); } catch (e) {}
      }
      if (!labelText && label) {
        if (label.contains && label.contains(selectEl)) {
          // Exclude the option list and our own proxy text inside a wrapping label.
          var copy = label.cloneNode(true);
          copy.querySelectorAll('select, .aw-hsel').forEach(function (node) { node.remove(); });
          labelText = copy.textContent.trim();
        } else {
          labelText = label.textContent.trim();
        }
      }
      if (labelText) menu.setAttribute('aria-label', labelText);
      else menu.removeAttribute('aria-label');
      btn.setAttribute('aria-label', labelText ? (labelText + '：' + lbl.textContent) : lbl.textContent);
    }

    var isOpen = false, isPinned = false, hoverAt = 0, closeTimer = null;
    var syncing = false, destroyed = false, menuDirty = true;

    function getPortalTarget() {
      var dlg = findAncestor(wrap, function (el) {
        return el.tagName === 'DIALOG' && el.hasAttribute && el.hasAttribute('open');
      });
      return dlg || document.body;
    }

    function cancelClose() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    }

    function positionMenu() {
      if (!isOpen || destroyed) return;
      if (typeof btn.getBoundingClientRect !== 'function' || typeof menu.getBoundingClientRect !== 'function') return;
      var winW = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1024;
      var winH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 768;
      var btnRect = btn.getBoundingClientRect();
      if (btnRect.width <= 0 || btnRect.height <= 0 || btnRect.bottom < 0 || btnRect.top > winH) {
        closeMenu(false);
        return;
      }
      menu.classList.remove('is-above');
      menu.style.minWidth = Math.min(Math.max(168, Math.round(btnRect.width)), Math.max(168, winW - 24)) + 'px';
      var margin = 12;
      var gap = 6;
      var rect = menu.getBoundingClientRect();
      var left = Math.max(margin, Math.min(btnRect.left, winW - margin - rect.width));
      var spaceBelow = winH - margin - btnRect.bottom;
      var spaceAbove = btnRect.top - margin;
      var top;
      if (rect.height > spaceBelow && spaceAbove > spaceBelow) {
        menu.classList.add('is-above');
        top = Math.max(margin, btnRect.top - gap - rect.height);
      } else {
        top = Math.max(margin, Math.min(winH - margin - rect.height, btnRect.bottom + gap));
      }
      menu.style.left = Math.round(left) + 'px';
      menu.style.top = Math.round(top) + 'px';
      var placed = menu.getBoundingClientRect();
      if (placed.width > 0 && (Math.abs(placed.left - left) > 1.5 || Math.abs(placed.top - top) > 1.5)) {
        menu.style.left = Math.round(left + (left - placed.left)) + 'px';
        menu.style.top = Math.round(top + (top - placed.top)) + 'px';
      }
    }

    function closeMenu(restoreFocus) {
      cancelClose();
      if (activeHoverSelect === api) activeHoverSelect = null;
      if (!isOpen && menu.hidden) return;
      isOpen = false;
      isPinned = false;
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
      menu.classList.remove('is-above');
      if (restoreFocus && !selectEl.disabled) focusNoScroll(btn);
    }

    function selectValue(val, restoreFocus) {
      var changed = selectEl.value !== val;
      if (changed) {
        selectEl.value = val;
        if (typeof selectEl.dispatchEvent === 'function') {
          try { selectEl.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
        }
      }
      menuDirty = true;
      syncDisplay();
      closeMenu(restoreFocus);
    }

    function rebuildOptions() {
      while (list.firstChild) list.removeChild(list.firstChild);
      var optsList = selectEl.options || [];
      var curVal = selectEl.value;
      var frag = (typeof DocumentFragment !== 'undefined' && typeof document.createDocumentFragment === 'function')
        ? document.createDocumentFragment()
        : list;

      for (var i = 0; i < optsList.length; i++) {
        (function (opt) {
          var text = (opt.textContent || opt.label || opt.value || '').trim();
          var active = (opt.value === curVal) || (!!opt.selected && selectEl.selectedIndex === i);
          var optDisabled = !!opt.disabled || (opt.parentNode && opt.parentNode.tagName === 'OPTGROUP' && !!opt.parentNode.disabled);
          var ob = document.createElement('button');
          ob.type = 'button';
          ob.className = 'aw-hsel-opt' + (active ? ' is-active' : '');
          ob.setAttribute('tabindex', '-1');
          ob.setAttribute('role', 'option');
          ob.setAttribute('aria-selected', active ? 'true' : 'false');
          ob.disabled = optDisabled;
          ob.dataset.value = opt.value;

          var t = document.createElement('span');
          t.className = 'aw-hsel-opt-lbl';
          t.textContent = text;
          ob.appendChild(t);

          if (active) {
            var chk = document.createElement('span');
            chk.className = 'aw-hsel-opt-chk';
            chk.setAttribute('aria-hidden', 'true');
            chk.innerHTML = hoverCheckSvg;
            ob.appendChild(chk);
          }

          ob.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (ob.disabled || selectEl.disabled) return;
            selectValue(opt.value, ev.detail === 0);
          });
          frag.appendChild(ob);
        })(optsList[i]);
      }

      if (frag !== list) list.appendChild(frag);
      menuDirty = false;
    }

    function openMenu(pin) {
      if (destroyed || selectEl.disabled || wrap.hidden) return;
      cancelClose();
      if (activeHoverSelect && activeHoverSelect !== api) activeHoverSelect.close();
      closeOpenCbiDropdowns(null);
      activeHoverSelect = api;
      isPinned = !!pin || isPinned;

      var target = getPortalTarget();
      if (menu.parentNode !== target) target.appendChild(menu);
      btn.setAttribute('aria-controls', menu.id);
      if (menuDirty) rebuildOptions();

      if (!isOpen) {
        isOpen = true;
        btn.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        menu.hidden = false;
        var activeEl = typeof list.querySelector === 'function' ? list.querySelector('.aw-hsel-opt.is-active') : null;
        if (activeEl && typeof list.scrollHeight === 'number' && list.scrollHeight > list.clientHeight) {
          list.scrollTop = Math.max(0, activeEl.offsetTop - Math.round((list.clientHeight - activeEl.offsetHeight) / 2));
        }
      }
      positionMenu();
    }

    function scheduleClose() {
      cancelClose();
      if (isPinned || !isOpen) return;
      closeTimer = setTimeout(function () {
        closeMenu(false);
      }, 180);
    }

    function resolveSelectedOption() {
      var optsList = selectEl.options || [];
      var idx = typeof selectEl.selectedIndex === 'number' ? selectEl.selectedIndex : -1;
      if (idx >= 0 && idx < optsList.length) return optsList[idx];
      var curVal = selectEl.value;
      for (var i = 0; i < optsList.length; i++) {
        if (optsList[i].value === curVal || optsList[i].selected) return optsList[i];
      }
      return optsList[0] || null;
    }

    function syncDisplay() {
      if (syncing || destroyed) return;
      syncing = true;
      try {
        var styleHidden = selectEl.style && selectEl.style.display === 'none';
        var clsHidden = hasClass(selectEl, 'hidden') || hasClass(selectEl, 'oc-hidden');
        wrap.hidden = !!selectEl.hidden || styleHidden || clsHidden;
        btn.disabled = !!selectEl.disabled;

        var selOpt = resolveSelectedOption();
        var curText = selOpt ? (selOpt.textContent || selOpt.label || selOpt.value || '').trim() : '';
        lbl.textContent = curText || selectEl.value || '';
        syncLabel();

        menuDirty = true;
        if (wrap.hidden || btn.disabled) {
          closeMenu(false);
        } else if (isOpen) {
          rebuildOptions();
          positionMenu();
        }
      } finally {
        syncing = false;
      }
    }

    function moveFocus(delta, edge) {
      var items = [];
      for (var i = 0; i < list.children.length; i++) {
        var c = list.children[i];
        if (c && !c.disabled) items.push(c);
      }
      if (!items.length) return;
      var cur = items.indexOf(document.activeElement);
      var next = edge || cur < 0
        ? (delta > 0 ? 0 : items.length - 1)
        : (cur + delta + items.length) % items.length;
      var item = items[next];
      focusNoScroll(item);
      // Only move the list viewport. The page or drawer must stay in place.
      if (list.getBoundingClientRect && item.getBoundingClientRect) {
        var visible = list.getBoundingClientRect();
        var row = item.getBoundingClientRect();
        if (row.top < visible.top) list.scrollTop += row.top - visible.top;
        else if (row.bottom > visible.bottom) list.scrollTop += row.bottom - visible.bottom;
      }
    }

    function hasNode(box, t) {
      if (!box || !t) return false;
      if (typeof box.contains === 'function') return box.contains(t);
      return box === t;
    }

    function onDocClick(ev) {
      if (isOpen && !hasNode(wrap, ev.target) && !hasNode(menu, ev.target)) {
        closeMenu(false);
      }
    }

    function onDocKey(ev) {
      if (!isOpen) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closeMenu(true);
      }
    }

    function onWinChange() {
      if (isOpen) positionMenu();
    }

    btn.addEventListener('pointerenter', function (ev) {
      if (ev.pointerType === 'touch' || selectEl.disabled) return;
      if (!isOpen) hoverAt = Date.now();
      openMenu(false);
    });
    btn.addEventListener('pointerleave', function (ev) {
      if (ev.pointerType === 'touch' || isPinned) return;
      scheduleClose();
    });
    menu.addEventListener('pointerenter', function (ev) {
      if (ev.pointerType === 'touch') return;
      cancelClose();
    });
    menu.addEventListener('pointerleave', function (ev) {
      if (ev.pointerType === 'touch' || isPinned) return;
      scheduleClose();
    });
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (selectEl.disabled) return;
      if (isOpen && !isPinned && Date.now() - hoverAt < 350) {
        isPinned = true;
        cancelClose();
        return;
      }
      if (isOpen) {
        closeMenu(false);
      } else {
        openMenu(true);
      }
    });
    btn.addEventListener('keydown', function (ev) {
      if (ev.key === 'Tab') {
        closeMenu(false);
      } else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        openMenu(true);
        moveFocus(ev.key === 'ArrowDown' ? 1 : -1);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        if (isOpen) closeMenu(false);
        else openMenu(true);
      }
    });
    menu.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        moveFocus(1);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        moveFocus(-1);
      } else if (ev.key === 'Home' || ev.key === 'End') {
        ev.preventDefault();
        moveFocus(ev.key === 'Home' ? 1 : -1, true);
      } else if (ev.key === 'Tab') {
        // The menu lives in a portal. Resume native Tab order at its trigger.
        closeMenu(true);
      }
    });

    function onSelectChange() { syncDisplay(); }
    if (typeof selectEl.addEventListener === 'function') selectEl.addEventListener('change', onSelectChange);
    if (typeof document.addEventListener === 'function') {
      document.addEventListener('click', onDocClick);
      document.addEventListener('keydown', onDocKey);
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('resize', onWinChange);
      window.addEventListener('scroll', onWinChange, true);
    }

    var proto = (typeof HTMLSelectElement !== 'undefined' && HTMLSelectElement.prototype)
      ? HTMLSelectElement.prototype
      : Object.getPrototypeOf(selectEl);
    function wrapProp(propName) {
      if (typeof Object.defineProperty !== 'function' || !proto) return;
      var desc = Object.getOwnPropertyDescriptor(proto, propName);
      if (!desc || !desc.set || !desc.get) return;
      try {
        Object.defineProperty(selectEl, propName, {
          configurable: true,
          get: function () { return desc.get.call(this); },
          set: function (v) { desc.set.call(this, v); syncDisplay(); }
        });
      } catch (e) {}
    }
    wrapProp('value');
    wrapProp('selectedIndex');
    wrapProp('disabled');
    wrapProp('hidden');

    var optObs = null;
    var lifeObs = null;
    var wasConnected = ('isConnected' in selectEl) ? !!selectEl.isConnected : true;
    var canTrackConn = ('isConnected' in selectEl);

    function destroy() {
      if (destroyed) return false;
      var focused = document.activeElement;
      var restoreFocus = !!(focused && (focused === btn || (typeof menu.contains === 'function' && menu.contains(focused))));
      destroyed = true;
      cancelClose();
      if (activeHoverSelect === api) activeHoverSelect = null;
      if (typeof selectEl.removeEventListener === 'function') selectEl.removeEventListener('change', onSelectChange);
      if (typeof document.removeEventListener === 'function') {
        document.removeEventListener('click', onDocClick);
        document.removeEventListener('keydown', onDocKey);
      }
      if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
        window.removeEventListener('resize', onWinChange);
        window.removeEventListener('scroll', onWinChange, true);
      }
      if (optObs && typeof optObs.disconnect === 'function') optObs.disconnect();
      if (lifeObs && typeof lifeObs.disconnect === 'function') lifeObs.disconnect();
      if (originalTabIndex == null) selectEl.removeAttribute('tabindex');
      else selectEl.setAttribute('tabindex', originalTabIndex);
      if (originalAriaHidden == null) selectEl.removeAttribute('aria-hidden');
      else selectEl.setAttribute('aria-hidden', originalAriaHidden);
      if (menu.parentNode) menu.parentNode.removeChild(menu);
      if (overlay) {
        selectEl.classList.remove('aw-hsel-overlay');
        if (wrap.parentNode) {
          wrap.parentNode.insertBefore(selectEl, wrap);
          wrap.parentNode.removeChild(wrap);
        }
      } else {
        selectEl.classList.remove('aw-hsel-native');
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
      delete selectEl._awHoverSelect;
      if (restoreFocus && !selectEl.disabled && selectEl.isConnected) selectEl.focus();
      return restoreFocus;
    }

    if (typeof MutationObserver === 'function') {
      optObs = new MutationObserver(function () { syncDisplay(); });
      optObs.observe(selectEl, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['disabled', 'hidden', 'style', 'class', 'selected', 'aria-label', 'aria-labelledby']
      });
      if (canTrackConn && document.body) {
        lifeObs = new MutationObserver(function () {
          var wrapConnected = ('isConnected' in wrap) ? !!wrap.isConnected : !!wrap.parentNode;
          var paired = overlay
            ? (typeof wrap.contains === 'function' ? wrap.contains(selectEl) : selectEl.parentNode === wrap)
            : (wrap.parentNode === selectEl.parentNode);
          if (selectEl.isConnected && wrapConnected && paired) {
            if (!wasConnected) syncLabel();
            wasConnected = true;
            return;
          }
          if (wasConnected) {
            var restoreFocus = destroy();
            if (selectEl.isConnected && selectEl.parentNode) {
              var rebuilt = hoverSelect(selectEl, opts);
              if (restoreFocus && rebuilt && !rebuilt.button.disabled && document.activeElement === selectEl) {
                rebuilt.button.focus();
              }
            }
          }
        });
        lifeObs.observe(document.body, { childList: true, subtree: true });
      }
    }

    syncDisplay();
    var api = {
      wrap: wrap,
      button: btn,
      menu: menu,
      overlay: overlay,
      syncLabel: syncLabel,
      sync: syncDisplay,
      close: function () { closeMenu(false); },
      destroy: destroy
    };
    selectEl._awHoverSelect = api;
    return api;
  }

  function hoverCbiDropdown(sb) {
    if (!sb || sb.nodeType !== 1 || !hasClass(sb, 'cbi-dropdown')) return null;
    if (hasClass(sb, 'btn') || hasClass(sb, 'cbi-button')) return null;
    if (typeof sb.hasAttribute === 'function' && sb.hasAttribute('data-aw-no-hsel')) return null;
    if (sb._awHoverCbi) return sb._awHoverCbi;

    var hoverAt = 0;
    var closeTimer = null;
    var isPinned = false;
    var programmaticOpen = false;

    function cancelClose() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    }

    function closeDropdownEl() {
      cancelClose();
      isPinned = false;
      if (!sb.hasAttribute || !sb.hasAttribute('open')) return;
      try {
        if (typeof CustomEvent === 'function' && typeof sb.dispatchEvent === 'function') {
          sb.dispatchEvent(new CustomEvent('cbi-dropdown-close', { bubbles: false }));
        } else {
          sb.removeAttribute('open');
        }
      } catch (e) {}
    }

    function isItemTarget(t) {
      var cur = t;
      while (cur && cur !== sb) {
        if (cur.tagName === 'LI' && cur.parentNode && hasClass(cur.parentNode, 'dropdown')) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    sb.addEventListener('pointerenter', function (ev) {
      if (ev.pointerType === 'touch') return;
      if (sb.hasAttribute('disabled') || sb.hasAttribute('hidden')) return;
      cancelClose();
      if (!sb.hasAttribute('open')) {
        if (activeHoverSelect) activeHoverSelect.close();
        closeOpenCbiDropdowns(sb);
        hoverAt = Date.now();
        isPinned = false;
        programmaticOpen = true;
        try {
          if (typeof sb.click === 'function') sb.click();
        } finally {
          programmaticOpen = false;
        }
      }
    });

    sb.addEventListener('pointerleave', function (ev) {
      if (ev.pointerType === 'touch' || isPinned) return;
      if (ev.relatedTarget && typeof sb.contains === 'function' && sb.contains(ev.relatedTarget)) return;
      cancelClose();
      closeTimer = setTimeout(function () {
        if (!isPinned) closeDropdownEl();
      }, 180);
    });

    sb.addEventListener('click', function (ev) {
      if (programmaticOpen) return;
      if (isItemTarget(ev.target)) {
        isPinned = false;
        cancelClose();
        return;
      }
      if (sb.hasAttribute('open')) {
        if (!isPinned && Date.now() - hoverAt < 350) {
          ev.preventDefault();
          ev.stopPropagation();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          isPinned = true;
          cancelClose();
          return;
        }
        isPinned = false;
      }
    }, true);

    sb.addEventListener('cbi-dropdown-close', function () {
      isPinned = false;
      cancelClose();
    });

    var api = { close: closeDropdownEl };
    sb._awHoverCbi = api;
    return api;
  }

  function enhanceDropdowns(root) {
    root = root || document;
    if (!root) return 0;
    var count = 0;
    if (root.nodeType === 1) {
      if (root.tagName === 'SELECT') {
        if (hoverSelect(root)) count++;
      } else if (hasClass(root, 'cbi-dropdown')) {
        if (hoverCbiDropdown(root)) count++;
      }
    }
    if (typeof root.querySelectorAll !== 'function') return count;
    var nodes = [];
    ['select', '.cbi-dropdown'].forEach(function (sel) {
      var list = root.querySelectorAll(sel);
      for (var j = 0; j < list.length; j++) {
        if (list[j] && nodes.indexOf(list[j]) < 0) nodes.push(list[j]);
      }
    });
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el) continue;
      if (el.tagName === 'SELECT') {
        if (hoverSelect(el)) count++;
      } else if (hasClass(el, 'cbi-dropdown')) {
        if (hoverCbiDropdown(el)) count++;
      }
    }
    return count;
  }

  global.AirworkUI = {
    openModal: openModal,
    openDrawer: openDrawer,
    confirm: confirm,
    toast: toast,
    hoverSelect: hoverSelect,
    hoverCbiDropdown: hoverCbiDropdown,
    enhanceDropdowns: enhanceDropdowns,
    isOpen: function () { return openModalCount > 0; }
  };
})(window);
