/* @style begin forms-info */
/* ==========================================================================
 * 4. Native OpenWrt 25.12.6 LuCI Restyling
 * ========================================================================== */
/* @style end forms-info */

/* @style begin group-spacing */
/* A hidden sibling must not add spacing before the first visible group. */
#view > .cbi-map.f50-map-tabbed-card >
  .cbi-section:not(#cbi-firewall-fwver, [hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) ~
  .cbi-section:not(#cbi-firewall-fwver, [hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) {
  margin-top: var(--sp-4, 16px) !important;
  padding-top: var(--sp-4, 16px) !important;
  border-top: 1px solid var(--f50-border-subtle) !important;
}
/* @style end group-spacing */

/* @style begin nested-groups */
.cbi-value:has(> .cbi-section > ul.cbi-tabmenu),
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] > .cbi-value:has(> .cbi-section) {
  display: block;
  padding: 0 !important;
  border: 0 !important;
  margin: 0 !important;
}
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu),
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] > .cbi-section,
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] > .cbi-value > .cbi-section {
  background: transparent !important;
  border: 0 !important;
  border-radius: 0 !important;
  padding: 0 !important;
  margin: 0 !important;
  box-shadow: none !important;
}
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] >
  .cbi-section:not([hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) ~
  .cbi-section:not([hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]),
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] >
  .cbi-value:not([hidden], .hidden, .cbi-value-hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) ~
  .cbi-value:has(> .cbi-section):not([hidden], .hidden, .cbi-value-hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) {
  margin-top: 14px !important;
}
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] > .cbi-section > .cbi-section-descr:first-child,
.cbi-value > .cbi-section:has(> ul.cbi-tabmenu) .cbi-section-node-tabbed > [data-tab-title] > .cbi-value > .cbi-section > .cbi-section-descr:first-child {
  margin-top: 0;
}
/* @style end nested-groups */

/* @style omit local-tab-shape */

/* @style omit compact-tab-shape */

/* @style begin tab-panels */
.cbi-section > .cbi-section-node-tabbed .cbi-tabcontainer >
  .cbi-section:not([hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) ~
  .cbi-section:not([hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"]) {
  margin-top: 16px !important;
}
/* @style end tab-panels */

/* @style begin field-width */
.cbi-value-field {
  min-width: 0;
}
/* Only form fields use a horizontal basis. In stacked table rows this
   would otherwise set the height of every cell to 260px. */
.cbi-value-field:not(.td):not(td) {
  flex: 1 1 260px;
}
/* @style end field-width */

/* @style begin inset-fields */
  :is(.f50k-row, .vr-field, .f50-inset, .mud-data-sim, .f50a-bar, .oc .sub-card, .f50-ch-group, .k-tile, .f50k-lamp-box, .f50-log-toolbar)
/* @style end inset-fields */

/* @style begin password-control */
/* Keep the original LuCI password toggle and its translated accessible name. */
:is(#maincontent, #modal_overlay, dialog) .control-group:has(> input.cbi-input-password:first-child + button.cbi-button-neutral[aria-label]:last-child) {
  position: relative;
  width: min(300px, 100%);
  & > input.cbi-input-password {
    width: 100%;
    min-width: 0;
    padding-inline-end: 42px;
  }
  & > button.cbi-button-neutral {
    position: absolute;
    inset: 0 0 0 auto;
    width: 40px;
    min-width: 0;
    padding: 0;
    font-size: 0;
    color: var(--f50-text-2);
    border: 0;
    background: transparent;
    box-shadow: none;
    &:hover { color: var(--f50-accent-strong); }
    &:focus-visible { outline: 2px solid var(--f50-focus); outline-offset: -4px; }
    &::after {
      content: "";
      width: 18px;
      height: 18px;
      background: currentColor;
      mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8'%3E%3Cpath d='M1 12Q12 -2 23 12Q12 26 1 12Z'/%3E%3Ccircle cx='12' cy='12' r='3'/%3E%3C/svg%3E") center / contain no-repeat;
    }
  }
  & > input[type="text"] + button::before {
    content: "";
    position: absolute;
    width: 21px;
    height: 1.6px;
    transform: rotate(45deg);
    background: currentColor;
    box-shadow: 0 -2px var(--f50-input-bg);
    z-index: 1;
  }
}
/* @style end password-control */

/* @style begin compact-log-tools */
@media (max-width: 640px) {
  .f50-log-toolbar { padding: 8px; gap: 6px; margin-bottom: 8px; }
  .f50-log-grid { gap: 8px; }
  .f50-log-field:has(.f50-log-range) { grid-column: 1 / -1; }
  .f50-log-field-head { flex-wrap: wrap; gap: 4px; }
  .f50-log-meta-bar { gap: 6px; padding-top: 6px; }
}
@media (max-width: 359px) {
  .f50-log-grid { grid-template-columns: minmax(0, 1fr); }
}
/* @style end compact-log-tools */

/* @style begin cron-layout */
body[data-page="admin-system-crontab"] #view:has(> p > textarea) {
  background: var(--f50-card);
  border: 1px solid var(--f50-border-subtle);
  border-radius: var(--r-panel);
  padding: var(--f50-panel-pad);
  margin: 0;
  box-shadow: var(--f50-shadow-sm);
  & > p:has(> textarea) { margin: 0; }
  & > .cbi-page-actions {
    margin: var(--sp-3) 0 0;
    padding: var(--sp-3) 0 0;
    border-top: 1px solid var(--f50-border-subtle);
  }
}
/* @style end cron-layout */

/* @style begin package-list */
/* Keep LuCI's native package controls, pager callbacks and table. */
body[data-page="admin-system-package-manager"] #view {
  & > .cbi-section:has(#disk-space-label) { margin-bottom: 12px; }
  & .controls:not(:has(> .pager)) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px 16px;
    margin: 0;
    & > div {
      min-width: 0;
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      padding: 0;
      gap: 10px;
      white-space: normal;
    }
    & > div[hidden] { display: none; }
    & > div > label {
      flex: none;
      min-width: 0;
      margin: 0;
      color: var(--f50-text-2);
      font-size: var(--fs-xs);
      font-weight: 500;
    }
    & > div:has(> #disk-space-label) { grid-column: 1 / -1; }
    & .cbi-progressbar {
      grid-template-columns: max-content 1fr;
      grid-template-rows: auto;
      gap: 12px;
      min-height: 0;
      min-width: 0;
      &::before, & > div { grid-area: 1 / 2; }
    }
    & :is(#filter-label, #action-label) { display: none; }
    & .control-group {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      min-width: 0;
      width: 100%;
      & > input { flex: 1 1 100px; min-width: 0; }
      & > .btn { flex: none; }
    }
    & .f50-package-more::after { content: '⌄'; margin-inline-start: 6px; }
    & .f50-package-more[aria-expanded="true"]::after { content: '⌃'; }
    & > div:has(> #action-label) { grid-area: 2 / 2; }
    & > div:has([name="filter_i18n"]) { flex-wrap: wrap; }
    & > div:has([name="filter_i18n"]) > div { flex-grow: 0; }
  }
  & > .cbi-section:has(#packages) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-rows: auto minmax(0, 1fr);
    align-items: center;
    gap: 12px;
    margin-bottom: 0;
    & > .mode { margin: 0 !important; justify-self: start; }
    & > .controls { margin: 0; justify-self: end; }
    & > .controls:last-child { display: none !important; }
    & > .f50-obs-scroll { grid-column: 1 / -1; align-self: stretch; margin: 0; }
    & .pager {
      display: flex;
      align-items: center;
      flex-wrap: nowrap;
      min-width: 0;
      gap: 10px;
      padding: 0;
      & > .text { font-size: var(--fs-sm); color: var(--f50-text-2); font-variant-numeric: tabular-nums; }
      & > .btn { flex: none; min-width: 36px; min-height: 34px; padding: 4px 10px; }
    }
    & #packages :is(.th, .td).left { text-align: left !important; }
  }
  @media (max-width: 1100px) {
    & .controls:not(:has(> .pager)) {
      grid-template-columns: minmax(0, 1fr);
      & > div:has(> #action-label) { grid-area: 3 / 1; }
      & > div:has(> #download-label) { flex-wrap: wrap; }
      @media (min-width: 768px) {
        & > div:has(> #download-label) > .control-group { flex: 1; }
        row-gap: 6px;
      }
    }
  }
  @media (max-width: 767px) {
    & > .cbi-section:has(#packages) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: auto auto auto;
      & > .controls { justify-self: stretch; }
      & .pager { justify-content: space-between; gap: 4px; }
      & .pager > .text { white-space: normal; }
    }
    & .controls:not(:has(> .pager)) > div:has(> #disk-space-label) {
      flex-wrap: wrap;
      gap: 4px;
      & .cbi-progressbar {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto 6px;
        gap: 6px;
        &::after { white-space: normal; }
        &::before, & > div { grid-area: 2 / 1; }
      }
    }
  }
}
/* @style end package-list */

/* @style omit split-action */

/* @style begin action-info */
/* LuCI Page Actions: docked cleanly inside card footer (.f50-actions-docked) or frameless fallback */
/* @style end action-info */

/* @style begin dialog */
#modal_overlay > .modal {
  width: min(520px, 100%);
  max-height: 86vh;
  max-height: 86dvh;
  overflow-y: auto;
  padding: 16px 20px;
  border-radius: var(--r-dialog);
  border: 1px solid var(--f50-border);
  background: var(--f50-modal);
  color: var(--f50-text);
  box-shadow: var(--f50-shadow-modal);
}
/* @style end dialog */

/* @style omit editor-actions */

/* @style omit apply-bar */
