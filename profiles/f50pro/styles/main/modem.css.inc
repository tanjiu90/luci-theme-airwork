/* @style begin extensions */
/* ==========================================================================
 * 6. MU300, U30Pro, OpenClash & Custom Views Bridge (Zero Gradient, Zero Blur)
 * ========================================================================== */
.mud {
  font-family: var(--f50-font) !important;
  color: var(--f50-text) !important;
  font-size: 0.875rem !important;
}
.mud-card {
  background: var(--f50-card) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
/* Keep read-only values next to their labels. Switches, client counts and
 * frequency bars use separate layouts even when they share the row class. */
#view :is(.mud-card, .mud-rows) > .mud-r:not(.mud-voice-row):has(> .mud-k:first-child + .mud-v:last-child) {
  display: grid;
  grid-template-columns: min(10rem, 38%) minmax(0, 1fr);
  align-items: baseline;
  min-width: 0;
  & > :is(.mud-k, .mud-v) {
    min-width: 0;
    text-align: start;
    word-break: normal;
    overflow-wrap: anywhere;
  }
}
#view :is(#mud-ttl, .mud-charge-card) > .mud-r {
  max-inline-size: 40rem;
  padding-block: 7px;
  border-bottom-style: solid;
}
#view #mud-ttl { container: ttl / inline-size; }
#view #mud-ttl > h3 { margin-bottom: 6px; }
#view #mud-ttl > h3::before { content: none; }
#view #mud-ttl > h3 + .mud-note { padding-bottom: 8px; }
#view #mud-ttl-value { text-align: center; }
@container ttl (max-width: 32rem) {
  #view #mud-ttl-nft + div {
    display: grid !important;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    & > :is(input, button) { width: 100% !important; min-width: 0; padding-inline: 4px; }
  }
}
@media (min-width: 1260px) {
  #view #mud-ttl {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    grid-auto-flow: row dense;
    column-gap: clamp(24px, 3vw, 48px);
    & > h3, & > h3 + .mud-note { grid-column: 1 / -1; }
    & > .mud-r { grid-column: 1; align-items: center; }
    & > #mud-ttl-nft, & > #mud-ttl-nft ~ * { grid-column: 2; align-self: center; }
  }
}
.mud-sec {
  background: var(--f50-card) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  margin: 0 0 var(--sp-3) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
.mud-sec:last-child {
  margin-bottom: 0 !important;
}
.mud-body > .mud-sec + .mud-sec {
  border-top: 1px solid var(--f50-border-subtle) !important;
  margin-top: 0 !important;
  padding-top: var(--f50-panel-pad) !important;
}
.mud-card .mud-sec,
.cbi-section .mud-sec {
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  padding: 0 !important;
  box-shadow: none !important;
}
#mud-roaming:empty {
  display: none !important;
}
#mud-roaming:not(:empty) {
  margin-bottom: var(--sp-3) !important;
}
#mud-roaming > .mud-sec:last-child {
  margin-bottom: 0 !important;
}
.mud-sec > h3 {
  margin: 0 0 10px !important;
}
.mud-sec > p:empty,
.mud-sec > .mud-note:empty {
  display: none !important;
}
.mud-sec > :last-child,
.mud-sec > :has(+ p:empty:last-child),
.mud-sec > :has(+ .mud-note:empty:last-child) {
  margin-bottom: 0 !important;
}
.mud-card.mud-sim-selector,
.mud-card:is(details):not([open]) {
  border-radius: var(--r-bar-compact) !important;
  padding: 9px var(--f50-panel-pad) !important;
}
.mud-card.mud-sim-selector[open],
.mud-card:is(details)[open] {
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
}
.mud-card > p:empty,
.mud-card > .mud-note:empty,
.mud-card > .mud-core-status:empty,
.mud-card > .s:empty:last-child {
  display: none !important;
}
.mud-card > :last-child,
.mud-card > :has(+ p:empty:last-child),
.mud-card > :has(+ .mud-note:empty:last-child),
.mud-card > :has(+ .mud-core-status:empty:last-child) {
  margin-bottom: 0 !important;
}
.mud-grid {
  align-items: start !important;
}
.mud-tr-grid {
  align-items: stretch !important;
}
.mud-tr-grid > .mud-card {
  display: flex;
  flex-direction: column;
}
@media (max-width: 1000px) {
  .mud-tr-grid {
    align-items: start !important;
  }
}
.mud-traffic .mud-card > h3::before {
  display: none !important;
  content: none !important;
}
.mud-tr-form .mud-tr-field input:not([type="checkbox"]):not([type="radio"]),
.mud-tr-form .mud-tr-field select {
  background-color: var(--f50-input-bg) !important;
  border: 1px solid var(--f50-input-border) !important;
  border-radius: var(--r-control) !important;
  color: var(--f50-text) !important;
}
/* Unified In-Container Hover-Auto-Expand SIM Picker + AT Inline Bar (v2.2.21) */
#maincontent .mud-sim-anchor:empty {
  display: none;
}
#maincontent .mud-sim-anchor {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  max-width: 100%;
}
#maincontent .mud-sim-inline-wrap {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-bottom: 10px;
}
#maincontent .mud-sim-pick {
  position: relative;
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  max-width: 100%;
}
#maincontent .mud-sim-pick-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 36px;
  padding: 0 11px;
  margin: 0;
  border: 1px solid var(--f50-input-border);
  border-radius: var(--r-control);
  background: var(--f50-bg-soft);
  color: var(--f50-text);
  font-family: var(--f50-font);
  font-size: var(--fs-sm);
  font-weight: 500;
  line-height: 1.25;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: none;
  transition: background-color 0.15s var(--ease-std), border-color 0.15s var(--ease-std);
}
#maincontent .mud-sim-pick-btn:hover,
#maincontent .mud-sim-pick-btn.is-open {
  background: var(--f50-input-bg-hover);
  border-color: var(--f50-input-border-hover);
}
#maincontent .mud-sim-pick-btn:active {
  background: var(--f50-accent-soft);
}
#maincontent .mud-sim-pick-btn:focus-visible {
  outline: 2px solid var(--f50-focus);
  outline-offset: 2px;
}
#maincontent .mud-sim-pick-ico {
  flex: 0 0 auto;
  display: inline-flex;
  color: var(--f50-text-2);
}
#maincontent .mud-sim-pick-lbl {
  font-weight: 600;
  color: var(--f50-text);
}
#maincontent .mud-sim-pick-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: var(--r-pill);
  background: var(--f50-accent-soft);
  color: var(--f50-accent-strong);
  font-size: var(--fs-2xs);
  font-weight: 600;
  line-height: 1.25;
}
#maincontent .mud-sim-pick-badge[hidden] {
  display: none !important;
}
#maincontent .mud-sim-pick-chev {
  flex: 0 0 auto;
  display: inline-flex;
  color: var(--f50-text-3);
  transition: transform 0.16s var(--ease-std), color 0.16s var(--ease-std);
}
#maincontent .mud-sim-pick-btn.is-open .mud-sim-pick-chev {
  transform: rotate(180deg);
  color: var(--f50-accent-strong);
}
#maincontent .mud-sim-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  z-index: 40;
  min-width: 224px;
  max-width: min(300px, calc(100vw - 24px));
  padding: 6px;
  border: 1px solid var(--f50-border-subtle);
  border-radius: 14px;
  background: var(--f50-card);
  box-shadow: var(--f50-shadow-flyout);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
#maincontent .mud-sim-menu[hidden] {
  display: none !important;
}
#maincontent .mud-sim-menu.is-above {
  top: auto;
  bottom: calc(100% + 6px);
}
#maincontent .mud-sim-menu::before {
  content: "";
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  height: 10px;
}
#maincontent .mud-sim-menu.is-above::before {
  top: auto;
  bottom: -10px;
}
#maincontent .mud-sim-opt {
  appearance: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 36px;
  padding: 7px 10px;
  border: 0;
  border-radius: var(--r-control);
  background: transparent;
  color: var(--f50-text);
  font-family: var(--f50-font);
  font-size: var(--fs-sm);
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  box-shadow: none;
  transition: background-color 0.14s var(--ease-std), color 0.14s var(--ease-std);
}
#maincontent .mud-sim-opt:hover:not(:disabled) {
  background: var(--f50-bg-soft);
}
#maincontent .mud-sim-opt:active:not(:disabled) {
  background: var(--f50-accent-soft);
}
#maincontent .mud-sim-opt.is-active {
  background: var(--f50-accent-soft);
  color: var(--f50-accent-strong);
  font-weight: 600;
}
#maincontent .mud-sim-opt:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
#maincontent .mud-sim-opt:focus-visible {
  outline: 2px solid var(--f50-focus);
  outline-offset: -2px;
}
#maincontent .mud-sim-opt-main {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
  flex: 1 1 auto;
}
#maincontent .mud-sim-opt-lbl {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#maincontent .mud-sim-opt-sub {
  font-size: var(--fs-2xs);
  font-weight: 400;
  color: var(--f50-text-3);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#maincontent .mud-sim-opt-sub:empty {
  display: none;
}
#maincontent .mud-sim-opt-chk {
  flex: 0 0 auto;
  color: var(--f50-accent-strong);
}
#maincontent .mud-sim-menu-note {
  margin-top: 4px;
  padding: 6px 10px 2px;
  border-top: 1px solid var(--f50-border-subtle);
  font-size: var(--fs-2xs);
  line-height: 1.4;
  color: var(--f50-text-3);
}
/* ---- Hero Hover SIM Selector & Progressive Hover Select (.f50-hsel) ---- */
#maincontent .mud-sim-hero {
  position: relative;
  z-index: 30;
}
#maincontent .mud-sim-hero > .mud-sim-toggle {
  min-height: 32px;
  padding: 0 11px;
  border: 1px solid var(--f50-input-border);
  border-radius: var(--r-pill);
  background: var(--f50-bg-soft);
  color: var(--f50-text);
  font-family: var(--f50-font);
  font-size: var(--fs-2xs);
  font-weight: 600;
  transition: background-color 0.15s var(--ease-std), border-color 0.15s var(--ease-std);
}
#maincontent .mud-sim-hero > .mud-sim-toggle:hover {
  background: var(--f50-input-bg-hover);
  border-color: var(--f50-input-border-hover);
}
#maincontent .mud-sim-hero > .mud-sim-toggle:active {
  background: var(--f50-accent-soft);
}
#maincontent .mud-sim-hero[open] > .mud-sim-toggle {
  background: var(--f50-input-bg-hover);
  border-color: var(--f50-accent-strong);
}
#maincontent .mud-sim-hero:not([open]) > .mud-sim-options {
  display: none !important;
}
#maincontent .mud-sim-hero[open] > .mud-sim-options {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  right: auto;
  z-index: 45;
  width: auto;
  min-width: 224px;
  max-width: min(300px, calc(100vw - 24px));
  padding: 6px;
  border: 1px solid var(--f50-border-subtle);
  border-radius: 14px;
  background: var(--f50-card);
  box-shadow: var(--f50-shadow-flyout);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
#maincontent .mud-sim-hero[open] > .mud-sim-options.is-above {
  top: auto;
  bottom: calc(100% + 6px);
}
#maincontent .mud-sim-hero > .mud-sim-options::before {
  content: "";
  position: absolute;
  top: -10px;
  left: 0;
  right: 0;
  height: 10px;
}
#maincontent .mud-sim-hero > .mud-sim-options.is-above::before {
  top: auto;
  bottom: -10px;
}
/* @style end extensions */

/* @style begin addon-selectors */
.f50k-row .f50-hsel--full > .f50-hsel-btn,
.f50k-lamp-box .f50-hsel--full > .f50-hsel-btn,
.vr-field .f50-hsel--full > .f50-hsel-btn,
/* @style end addon-selectors */

/* @style begin color-picker */
.f50k-color-sel-wrap > .f50-hsel > .f50-hsel-btn {
  padding-left: 28px !important;
}
/* @style end color-picker */

/* @style begin forwarding */
@media (forced-colors: active) {
  #maincontent .mud-sim-hero > .mud-sim-options,
  #maincontent .mud-sim-pick-btn,
  #maincontent .mud-sim-menu,
  .f50-hsel-btn,
  .f50-hsel-menu {
    border: 1px solid CanvasText;
  }
}
.mud-fwd-channel,
.mud-fwd-channel > :last-child,
:not(.mud-fwd-pair):not(.fwd-pair) > .mud-fwd-field:last-child {
  margin-bottom: 0 !important;
}
/* The rules and filters set the row height. The delivery log scrolls in the
   remaining space and returns to its natural height in the single column. */
#maincontent .mud-fwd .fwd-card-head > h3,
#maincontent .mud-fwd .fwd-sec-head-left > h3,
#maincontent .mud-fwd .fwd-head-title-row > h3 {
  margin: 0;
}
@media (min-width: 1024px) and (max-width: 1220px) {
  #maincontent .mud-fwd .fwd-grid {
    grid-template-columns: minmax(0, 1fr) minmax(268px, 39%);
    gap: 12px;
  }
  #maincontent .mud-fwd .fwd-head { gap: 8px; }
  #maincontent .mud-fwd .fwd-head-main { flex-basis: 9rem; }
  #maincontent .mud-fwd .fwd-method-seg { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  #maincontent .mud-fwd .fwd-pair--url { grid-template-columns: minmax(0, 1fr) minmax(138px, 40%); }
  #maincontent .mud-fwd .fwd-sec-head-row { gap: 6px; }
  #maincontent .mud-fwd .fwd-sec-head-actions { margin-inline-start: auto; }
}
@media (min-width: 1024px) {
  body[data-page="admin-modem-forward"] :is(.f50-content, .f50-content-inner, .f50-workspace, #view) {
    display: flex;
    flex-direction: column;
    min-width: 0;
    flex: 1 0 auto;
  }
  #view > .mud-fwd,
  #maincontent .mud-fwd .fwd-grid:not(:has(.fwd-side > .f50-card-folded:last-child)) {
    flex: 1 0 auto;
  }
  #maincontent .mud-fwd .fwd-grid {
    align-items: stretch;
  }
  #maincontent .mud-fwd .fwd-side > .fwd-card:last-child {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
  }
  #maincontent .mud-fwd .fwd-side > .fwd-card:last-child > .fwd-group {
    display: flex;
    flex-direction: column;
    flex: 1 1 auto;
  }
  #maincontent .mud-fwd .fwd-history {
    flex: 1 1 auto;
    contain: size;
    min-height: 7rem;
    max-height: none;
  }
  #maincontent .mud-fwd .fwd-history-empty {
    min-height: 100%;
    padding-block: 10px;
  }
}
#maincontent .mud-fwd .fwd-card {
  background: var(--f50-card) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
#maincontent .mud-fwd .fwd-group {
  background: var(--f50-bg-subtle) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-inner) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd .fwd-seg {
  background: var(--f50-ch-tray) !important;
  border: 1px solid transparent !important;
}
#maincontent .mud-fwd .fwd-seg-btn {
  border: 1px solid transparent !important;
  background: transparent !important;
  color: var(--f50-text-2) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd .fwd-seg-btn:hover:not(:disabled):not(.is-active) {
  background: var(--f50-sim-standby) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-fwd .fwd-seg-btn.is-active {
  background: var(--f50-sim-mounted) !important;
  color: var(--f50-text) !important;
  box-shadow: var(--f50-shadow-nested) !important;
}
#maincontent .mud-fwd .fwd-seg-btn.is-routing .fwd-seg-dot {
  background: var(--f50-unread-dot) !important;
}
#maincontent .mud-fwd .fwd-seg-btn.is-routing-on .fwd-seg-dot {
  background: var(--f50-success) !important;
}
#maincontent .mud-fwd .fwd-ico-btn {
  border: 1px solid transparent !important;
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text-2) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd .fwd-ico-btn:hover:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-fwd .fwd-clear-btn {
  border: 0 !important;
  background: transparent !important;
  color: var(--f50-danger) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd .fwd-clear-btn:hover:not(:disabled) {
  background: var(--f50-danger-soft) !important;
}
#maincontent .mud-fwd .fwd-clear-btn:disabled {
  color: var(--f50-text-3) !important;
}
#maincontent .mud-fwd .fwd-token-chip {
  border: 1px solid var(--f50-border-subtle) !important;
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text-2) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd .fwd-token-chip:hover:not(:disabled) {
  background: var(--f50-accent-soft) !important;
  border-color: var(--f50-accent-border) !important;
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-fwd input[type="checkbox"].fwd-switch {
  border: 0 !important;
  background: var(--f50-switch-off) !important;
  box-shadow: none !important;
}
#maincontent .mud-fwd input[type="checkbox"].fwd-switch:checked {
  background: var(--f50-switch-on) !important;
}
#maincontent .mud-fwd input[type="checkbox"].fwd-switch.fwd-switch--danger:checked {
  background: var(--f50-danger-solid) !important;
}
@media (min-width: 768px) {
  #maincontent .mud-sim-seg-btn {
    min-height: 30px !important;
    height: 30px !important;
  }
  #maincontent .mud-fwd .fwd-head-actions .mud-btn {
    min-height: 34px !important;
    height: 34px !important;
    padding-top: 0 !important;
    padding-bottom: 0 !important;
  }
  #maincontent .mud-fwd .mud-fwd-field :is(input:not([type="checkbox"]):not([type="radio"]), select) {
    min-height: 38px !important;
    height: 38px !important;
  }
}
#maincontent .mud-fwd .mud-fwd-field :is(input:not([type="checkbox"]):not([type="radio"]), select, textarea:not(:disabled)):hover:not(:disabled):not(:focus) {
  background-color: var(--f50-input-bg-hover) !important;
  border-color: var(--f50-input-border-hover) !important;
}

/* @style end forwarding */
