/* @style begin font-faces */
/* ==========================================================================
 * F50 Pro Unified Design Tokens — XiaoPangXie v3 Edition (v@ADDON_VERSION@)
 * Ratified by Antigravity x ccodex x claudex:
 * - Default Light (Apple HIG Airy Daylight) + Harmonic Deep Slate-Blue Dark
 * - Surface-First tonal hierarchy (filled controls + WCAG 1.4.11 >=3:1 input borders)
 * - Dynamic rem type scale (--fs-2xs = 0.75rem/12px floor -> --fs-title = 1.625rem)
 * - Light, Dark, and @media (prefers-contrast: more) variants
 * - Ordered concentric radius scale (R_outer - Padding = R_inner)
 * ========================================================================== */

@font-face {
  font-family: "MiSans";
  src: url("./fonts/MiSans-Regular.woff2?v=@ADDON_VERSION@") format("woff2");
  font-style: normal;
  font-weight: 400 500;
  font-display: swap;
}
@font-face {
  font-family: "MiSans";
  src: url("./fonts/MiSans-Semibold.woff2?v=@ADDON_VERSION@") format("woff2");
  font-style: normal;
  font-weight: 600 900;
  font-display: swap;
}

/* ==========================================================================
 * Default Light Mode (Airy Daylight — XiaoPangXie v3 Native Surface Hierarchy)
 * ========================================================================== */
/* @style end font-faces */

/* @style begin font-families */
  --f50-font: "MiSans", "PingFang SC", -apple-system, BlinkMacSystemFont, "Noto Sans CJK SC", sans-serif;
  --f50-font-mono: ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", "MiSans", "PingFang SC", monospace;
/* @style end font-families */

/* @style begin body-scale */
  --fs-body: 0.90625rem;  /* 14.5px */
/* @style end body-scale */

/* @style begin sidebar-width */
  --f50-sider-w: clamp(184px, 104px + 7.8125vw, 224px); /* 1024–1536px */
/* @style end sidebar-width */

/* @style begin page-width */
  --f50-page-max: 1820px;
  --f50-tabbar-h: 58px;
/* @style end page-width */

/* @style begin surface-colors */
  --f50-bg: #F5F7FA;
  --f50-surface-group: #FAFBFD;
  --f50-chrome: #FAFBFD;
/* @style end surface-colors */

/* @style begin switch-palette */
  --f50-switch-width: 52px;
  --f50-switch-height: 26px;
  --f50-switch-inset: 2px;
  --f50-switch-thumb: 28px;
  --f50-switch-travel: calc(var(--f50-switch-width) - var(--f50-switch-thumb) - 2 * var(--f50-switch-inset));
  --f50-switch-shadow: 0 1px 3px rgb(0 0 0 / 16%), 0 1px 1px rgb(0 0 0 / 6%);
  --f50-switch-on: #34C759;
  --f50-switch-off: #DEDFE4;
  --f50-switch-knob: #FFFFFF;
  --f50-switch-edge: #31425A;
/* @style end switch-palette */

/* @style begin chart-colors */
  --f50-progress-fill: #535FC0;

  --f50-chart-1: #535FC0;
/* @style end chart-colors */

/* @style begin aliases-info */
  /* ---- Universal Alias Bridge (mu300 / u30pro / LuCI Bootstrap / Custom Views) ---- */
/* @style end aliases-info */

/* @style begin custom-aliases */
  /* u30pro/kit.css bridge */
  --u-surface: var(--f50-card);
  --u-surface-2: var(--f50-bg-soft);
  --u-surface-3: var(--f50-table-head);
  --u-line: var(--f50-border-subtle);
  --u-text: var(--f50-text);
  --u-text-2: var(--f50-text-2);
  --u-text-3: var(--f50-text-3);
  --u-accent: var(--f50-accent);
  --u-accent-2: var(--f50-accent-strong);
  --u-on-accent: var(--f50-on-accent);
  --u-ok: var(--f50-success);
  --u-warn: var(--f50-warning);
  --u-bad: var(--f50-danger);
  --u-shadow: var(--f50-shadow-sm);
  --u-radius: var(--r-panel);

/* @style end custom-aliases */

/* @style begin dark-switch */
  --f50-switch-off: #45464D;
  --f50-switch-edge: #152338;
/* @style end dark-switch */

/* @style begin contrast-switch */
    --f50-switch-edge: #152338;
/* @style end contrast-switch */
