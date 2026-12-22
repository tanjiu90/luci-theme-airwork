/* @style begin stylesheet-info */
/* ==========================================================================
 * F50 Pro XiaoPangXie v3 Master LuCI Theme Stylesheet (main.css v2.1.0)
 * 1. Global rem Typography, Accessible Focus & Forced-Colors, Overflow Hygiene
 * 2. Adaptive Fixed Floating Sidebar (Dual Rail / Single / Tablet / Mobile Tabbar)
 * 3. 3-Tier Navigation + Scheme A1 Realtime Toolbar + Scheme B1 Vertical Rail
 * 4. Native OpenWrt 25.12.6 LuCI Restyling + Accessible .sr-only Headings
 * 5. MU300 / U30Pro / OpenClash Semantic Bridge & WCAG 1.4.11 >=3:1 Inputs
 * ========================================================================== */
/* @style end stylesheet-info */

/* @style begin terminal-selectors */
.mud-out,
.f50k-log,
.f50v-log {
/* @style end terminal-selectors */

/* @style begin log-tracks */
.f50v-log::-webkit-scrollbar-track,
.f50k-log::-webkit-scrollbar-track,
/* @style end log-tracks */

/* @style begin surface-curves */
@supports (corner-shape: superellipse(1.5)) {
  .f50-rail,
  .f50-sider,
  #view > .cbi-map.f50-map-tabbed-card,
  .cbi-section,
  .f50-sys-shell,
  .mud-sec,
  .mud-card,
  .mud-kpi,
  .f50a-card, .f50k-card, .f50r-card, .f50u-card, .f50v-card, .vr-card,
  .f50a-item, .f50a-bar, .f50k-stat, .f50k-row, .f50k-lamp-box,
  .f50r-stat, .f50r-seg .f50r-btn, .f50u-stat, .f50v-stat, .vr-field,
  .f50-fold-btn, .f50-quick-seg-btn,
  .mud-sms .mud-sms-sidebar,
  .mud-sms .mud-thread,
  .mud-sms .mud-conv,
  .mud-sms .mud-bub,
  .mud-sms .mud-sms-scope-menu,
  .mud-sms .mud-sms-scope-opt,
  .mud-sms .mud-sms-sim-menu,
  .mud-sms .mud-sms-sim-opt,
  .mud-sms .mud-sms-thread-head input,
  .mud-sms .mud-comp,
  .mud-fwd .fwd-card,
  .mud-fwd .fwd-group,
  .mud-fwd .fwd-seg,
  .mud-fwd .fwd-seg-btn,
  .mud-fwd .fwd-error,
  .mud-fwd .fwd-row-ico,
  .mud-sim-pick-btn,
  .mud-sim-menu,
  .mud-sim-opt,
  .mud-sim-hero > .mud-sim-options,
  .f50-hsel-btn,
  .f50-hsel-menu,
  .f50-hsel-opt,
  .mud-tr-table-box,
  .mud-sim-page .sim-card,
  .mud-euicc .eu-bar-card,
  .mud-euicc .eu-welcome,
  .mud-euicc .eu-adv-card,
  .mud-euicc .eu-card,
  .f50-nft-bar,
  .f50-nft-group,
  .mud-cpu-thermal-scroll,
  .f50-ts-card,
  .f50-ts-merged,
  .f50-ts-tile,
  .f50-ts-table-box,
  .f50-ts-pill,
  .mud-locks .mud-lock-band-col,
  .mud-locks #mud-auto-mode.mud-auto-mode,
  .mud-locks .mud-manual-cell,
  .mud-scroll, .f50-table-wrap, .vr-table-wrap,
  dialog.f50-cmdk-dialog,
  #modal_overlay > .modal {
    corner-shape: superellipse(1.5);
  }
}
/* @style end surface-curves */

/* @style begin navigation-shell */
/* ==========================================================================
 * 1. Adaptive Fixed App Shell (XiaoPangXie v3 Floating Rail + Floating Sider)
 * ========================================================================== */
.f50-shell {
  min-height: 100vh;
  min-height: 100dvh;
  width: 100%;
  background: var(--f50-bg);
}

/* L1a: Tablet icon rail (768–1023px) */
.f50-rail {
  position: fixed;
  top: var(--f50-shell-gap);
  left: var(--f50-shell-gap);
  bottom: var(--f50-shell-gap);
  width: var(--f50-rail-w);
  border-radius: var(--r-shell);
  background: var(--f50-surface-group);
  border: 1px solid var(--f50-border-subtle);
  box-shadow: var(--f50-shadow-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0;
  gap: 8px;
  overflow: hidden;
  z-index: 40;
}
.f50-rail-brand {
  width: 38px;
  height: 38px;
  border-radius: var(--r-pill);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  text-decoration: none;
}
.f50-rail-brand img { display: block; border-radius: 10px; }
.f50-tablet-drawer-btn { display: none; }
.f50-rail-nav {
  flex: 1 1 auto;
  width: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
}
.f50-rail-foot {
  padding-top: 6px;
  border-top: 1px solid var(--f50-border-subtle);
  display: flex;
  flex-direction: column;
  align-items: center;
}
.f50-rail-btn {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: var(--r-pill);
  border: 0;
  background: transparent;
  color: var(--f50-text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  transition: background-color 0.16s var(--ease-std), color 0.16s var(--ease-std);
}
.f50-rail-btn:hover {
  background: var(--f50-card);
  color: var(--f50-text);
  text-decoration: none;
}
.f50-rail-btn:active {
  background: var(--f50-inset-hover);
  transform: scale(0.95);
}
.f50-rail-btn.is-active {
  background: var(--f50-accent);
  color: var(--f50-on-accent);
}
.f50-rail-btn.is-active:active {
  filter: brightness(0.92);
}
.f50-rail-btn svg { width: 18px; height: 18px; display: block; }
.f50-rail-btn.f50-tablet-drawer-btn { display: none; }
@media (min-width: 1024px) {
  .f50-rail { display: none; }
}

/* L1b: Fixed Floating Text Sidebar (12-Module IA) */
.f50-sider {
  position: fixed;
  top: var(--f50-shell-gap);
  left: var(--f50-shell-gap);
  bottom: var(--f50-shell-gap);
  width: var(--f50-sider-w);
  border-radius: var(--r-shell);
  background: var(--f50-surface-group);
  border: 1px solid var(--f50-border-subtle);
  box-shadow: var(--f50-shadow-sm);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  z-index: 35;
}

.f50-sider-brand {
  min-height: 60px;
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  border-bottom: 1px solid var(--f50-border-subtle);
  flex-shrink: 0;
}
.f50-brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  text-decoration: none;
}
.f50-brand-link:hover { text-decoration: none; }
.f50-brand-mark {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.f50-brand-mark img { display: block; border-radius: 9px; }
.f50-brand-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
  line-height: 1.2;
}
.f50-brand-name {
  font-size: var(--fs-lg);
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--f50-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.f50-brand-cap {
  margin-top: 2px;
  font-size: var(--fs-2xs);
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--f50-text-3);
}

/* @style end navigation-shell */

/* @style begin sidebar-items */
.f50-nav-group-label {
  padding: 2px 12px 4px;
  font-size: var(--fs-2xs);
  font-weight: 500;
  letter-spacing: 0.04em;
  color: var(--f50-text-3);
  white-space: nowrap;
  overflow: hidden;
}
.f50-nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

/* L1 Sidebar Pill Item (38px min-height, solid white active pill + 5px right dot) */
.f50-nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 38px;
  padding: 7px 12px;
  border-radius: var(--r-pill);
  color: var(--f50-text-2);
  font-size: var(--fs-md);
  font-weight: 500;
  text-decoration: none;
  transition: background-color 0.16s var(--ease-std), color 0.16s var(--ease-std), transform 0.12s var(--ease-emph);
}
/* @style end sidebar-items */

/* @style begin active-item */
.f50-nav-item.is-active {
  background: var(--f50-card);
  color: var(--f50-text);
  font-weight: 600;
  box-shadow: var(--f50-shadow-sm);
}
.f50-nav-item.is-active:focus-visible {
  outline: 2px solid var(--f50-focus);
  outline-offset: 2px;
  box-shadow: var(--f50-shadow-sm), var(--f50-focus-ring);
}
.f50-nav-item.is-active::after {
  content: "";
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--f50-accent);
  margin-left: auto;
  flex-shrink: 0;
}
.f50-nav-ico {
  width: 18px;
  height: 18px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.f50-nav-ico svg { width: 16px; height: 16px; display: block; }
.f50-nav-item.is-active .f50-nav-ico { color: var(--f50-accent-strong); }
/* @style end active-item */

/* @style begin nav-badges */
.f50-nav-item.is-active.has-unread::after {
  display: none;
}
.f50-nav-item.is-active.has-updates::after {
  display: none;
}
.f50-rail-btn .f50-nav-badge {
  position: absolute;
  top: -3px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: var(--fs-2xs);
  font-weight: 700;
  box-shadow: 0 0 0 2px var(--f50-surface-group);
  pointer-events: none;
}
/* @style end nav-badges */

/* @style begin window-frame */
.f50-sider-foot {
  padding: 10px 14px;
  border-top: 1px solid var(--f50-border-subtle);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
}
.f50-sider-ver {
  font-size: var(--fs-2xs);
  color: var(--f50-text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.f50-sider-logout {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-height: 28px;
  padding: 4px 10px;
  border-radius: var(--r-pill);
  font-size: var(--fs-2xs);
  font-weight: 500;
  color: var(--f50-text-2);
  background: var(--f50-card);
  border: 1px solid var(--f50-border);
  white-space: nowrap;
  text-decoration: none;
  transition: background-color 0.14s var(--ease-std), border-color 0.14s var(--ease-std), color 0.14s var(--ease-std), transform 0.12s var(--ease-emph);
}
.f50-sider-logout:hover {
  color: var(--f50-danger);
  border-color: var(--f50-danger-border);
  background: var(--f50-danger-soft);
  text-decoration: none;
}
.f50-sider-logout:active {
  background: var(--f50-danger-border);
  transform: scale(0.97);
}

/* The master switch already has a track. Keep its state label on the card. */
#maincontent .f50v-master-ctrl {
  border: 0;
  padding: 0;
  background: transparent;
  min-height: 36px;
  max-width: 100%;
  flex-wrap: wrap;
}
#maincontent .f50v-slot-head-r {
  max-width: 100%;
  flex-shrink: 1;
}

/* One desktop sidebar. Pinning changes the content width, hovering does not. */
.f50-main {
  margin-left: calc(var(--f50-shell-gap) + var(--f50-sider-w));
  min-width: 0;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

@media (min-width: 1024px) {
  :root { --f50-header-h: calc(60px + var(--f50-shell-gap)); }
  .f50-header { padding-top: var(--f50-shell-gap); }
  .f50-sider-foot { padding: 8px 11px; gap: 4px; }
  .f50-sider-foot :is(.f50-sider-pin, .f50-sider-logout) {
    width: 40px;
    min-height: 40px;
    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    border-radius: var(--r-control);
    border: 0;
    padding: 0;
    background: transparent;
    color: var(--f50-text-2);
    cursor: pointer;
  }
  .f50-sider-foot :is(.f50-sider-pin, .f50-sider-logout):hover { background: var(--f50-inset-hover); }
  .f50-sider-foot .f50-sider-pin[aria-pressed="true"] { color: var(--f50-accent-strong); }
  .f50-sider-pin[aria-pressed="true"] path { fill: currentColor; }
  .f50-sider-logout span { display: none; }
  .f50-sider-logout svg { width: 18px; height: 18px; }
  .f50-sider-ver { min-width: 0; }
  html[data-sidebar="compact"] .f50-main { margin-left: calc(64px + var(--f50-shell-gap)); }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) {
    width: 64px;
    border-radius: 22px;
  }
  html[data-sidebar="compact"] .f50-sider:is(:hover,:has(:focus-visible)) { box-shadow: var(--f50-shadow-flyout); }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) :is(.f50-brand-copy,.f50-nav-group-label,.f50-sider-ver) { display: none; }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) .f50-nav-item.is-active::after { display: none; }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) .f50-nav-text {
    position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%);
  }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) :is(.f50-nav-item,.f50-sider-brand) {
    justify-content: center; padding-inline: 0;
  }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) .f50-sider-nav { padding-inline: 8px; scrollbar-width: none; }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) .f50-nav-badge { position: absolute; top: 0; right: 0; }
  html[data-sidebar="compact"] .f50-sider:not(:hover):not(:has(:focus-visible)) .f50-sider-foot {
    flex-direction: column-reverse;
    justify-content: center;
    gap: 6px;
  }
}

/* Sticky Top Header (64px) */
.f50-header {
  min-height: var(--f50-header-h);
  position: sticky;
  top: 0;
  z-index: 25;
  background: var(--f50-bg);
  border-bottom: 1px solid var(--f50-border);
  display: flex;
  justify-content: center;
  width: 100%;
}
.f50-header-inner {
  width: 100%;
  max-width: calc(var(--f50-page-max) + 2 * var(--f50-shell-gap));
  padding: 0 var(--f50-shell-gap);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}

/* @style end window-frame */

/* @style begin search */
.f50-crumb-sec { color: var(--f50-text-2); font-weight: 500; }
.f50-crumb-sep { color: var(--f50-text-3); font-size: var(--fs-sm); }
.f50-crumb-cur {
  color: var(--f50-text);
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Center Search Trigger Pill */
.f50-search-pill {
  flex: 0 1 320px;
  min-width: 160px;
  min-height: 36px;
  padding: 5px 10px 5px 14px;
  border-radius: var(--r-pill);
  border: 1px solid var(--f50-border);
  background: var(--f50-card);
  color: var(--f50-text-2);
  display: inline-flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
  font-size: var(--fs-sm);
  transition: border-color 0.16s var(--ease-std), color 0.16s var(--ease-std), transform 0.12s var(--ease-std);
}
/* @style end search */

/* @style begin telemetry */
.f50-search-pill kbd {
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid var(--f50-border);
  background: var(--f50-bg-soft);
  color: var(--f50-text-2);
  font-size: var(--fs-2xs);
  font-weight: 600;
  line-height: 1.3;
}

/* Header Right Cluster */
.f50-header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.f50-live-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 30px;
  padding: 4px 12px;
  border-radius: var(--r-pill);
  background: var(--f50-success-soft);
  color: var(--f50-success);
  font-size: var(--fs-2xs);
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none;
  transition: transform 0.12s var(--ease-std), opacity 0.16s var(--ease-std);
}
/* @style end telemetry */

/* @style begin theme-control */
.f50-theme-seg {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  min-height: 34px;
  border-radius: var(--r-pill);
  background: var(--f50-card);
  border: 1px solid var(--f50-border);
}
.f50-theme-seg button {
  width: 28px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: var(--r-pill);
  background: transparent;
  color: var(--f50-text-2);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.16s var(--ease-std), color 0.16s var(--ease-std), transform 0.12s var(--ease-std);
}
.f50-theme-seg button:hover { color: var(--f50-text); }
.f50-theme-seg button:active { transform: scale(0.94); }
.f50-theme-seg button.is-active {
  background: var(--f50-accent-soft);
  color: var(--f50-accent-strong);
}
/* @style end theme-control */

/* @style begin content-area */
/* Main Content Area */
.f50-content {
  flex: 1 1 auto;
  width: 100%;
  padding: var(--f50-shell-gap);
}
.f50-content:has(> .f50-content-inner > .f50-subhub:not(:empty)) {
  padding-top: var(--sp-1);
}
.f50-content-inner {
  width: 100%;
  max-width: var(--f50-page-max);
  margin: 0 auto;
}

.f50-about {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 12px 16px;
  margin: 0;
  align-items: baseline;
}
.f50-about dt { color: var(--f50-text-2); }
.f50-about dd { margin: 0; text-align: end; overflow-wrap: anywhere; }

/* ==========================================================================
 * 2. L2 Module Sub-Hub Bar (.f50-subhub) — Distinct from L3 #tabmenu!
 *    >=44px height, crisp bottom border + 2px Midnight Ink underline + overflow cue.
 * ========================================================================== */
.f50-subhub {
  position: relative;
  display: flex;
  align-items: stretch;
  gap: 6px;
  min-height: 44px;
  margin: 0 0 12px;
  padding: 0 2px;
  border-bottom: 1px solid var(--f50-border);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
/* @style end content-area */

/* @style begin subpage-button */
button.f50-subhub-link {
  border: 0;
  background: transparent;
  cursor: pointer;
}
/* @style end subpage-button */

/* @style begin tab-contrast */
@media (prefers-contrast: no-preference) {
  #tabmenu .tabs, .cbi-tabmenu { border-color: transparent; }
}
/* @style end tab-contrast */

/* @style omit tab-corners */

/* @style begin selected-tab */
  font-weight: 500;
/* @style end selected-tab */

/* @style begin tab-bar */
.f50-mobile-tabbar {
  display: none;
  position: fixed;
  left: var(--f50-shell-gap);
  right: var(--f50-shell-gap);
  bottom: calc(var(--f50-shell-gap) + env(safe-area-inset-bottom, 0px));
  min-height: var(--f50-tabbar-h);
  padding: 5px;
  border-radius: var(--r-pill);
  background: var(--f50-card);
  border: 1px solid var(--f50-border);
  box-shadow: var(--f50-shadow-flyout);
  z-index: 60;
  overflow: hidden;
  isolation: isolate;
  align-items: stretch;
  justify-content: space-around;
  gap: 2px;
}
/* @style end tab-bar */

/* @style begin tab-icon */
.f50-mtab svg { width: 20px; height: 20px; display: block; }
.f50-mtab[data-mod="sms"] { position: relative; }
.f50-mtab .f50-nav-badge {
  position: absolute;
  inset-block-start: 0;
  inset-inline-end: max(0px, calc(50% - 28px));
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 10px;
  box-shadow: 0 0 0 1.5px var(--f50-card);
}
#f50-hotspot:focus-visible { outline: 2px solid var(--f50-accent-strong); outline-offset: 2px; }
/* @style end tab-icon */
