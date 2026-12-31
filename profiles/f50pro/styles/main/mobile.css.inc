/* @style begin addon-layout */
#maincontent h3:is(.f50k-title, .f50r-title, .f50u-title, .f50v-title, .vr-title) {
  margin-bottom: 0;
}
.f50k-wrap, .f50v-wrap, .f50r-wrap, .f50a-wrap, .vr-wrap {
  max-width: var(--f50-page-max) !important;
  width: 100% !important;
  margin: 0 auto !important;
}
.f50k-card, .f50v-card, .f50r-card, .f50a-card, .vr-card {
  background: var(--f50-card) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
.f50k-stat, .f50v-stat, .f50r-stat, .vr-field {
  background: var(--f50-bg-soft) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-inner) !important;
}
.f50k-btn, .f50v-btn, .f50r-btn, .f50a-btn, .vr-btn {
  min-height: 34px !important;
  border-radius: var(--r-pill) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text) !important;
  font-family: var(--f50-font) !important;
  transition: background-color 0.16s var(--ease-std), border-color 0.16s var(--ease-std), transform 0.12s var(--ease-std) !important;
}
.f50r-seg .f50r-btn {
  min-height: 58px !important;
  border-radius: var(--r-inner) !important;
}
.f50k-btn:active:not(:disabled),
.f50v-btn:active:not(:disabled),
.f50r-btn:active:not(:disabled),
.f50a-btn:active:not(:disabled),
.vr-btn:active:not(:disabled) {
  transform: scale(0.98) !important;
}
.f50k-btn.primary, .f50v-btn.primary, .f50r-btn.primary, .f50a-btn.primary, .vr-btn.primary {
  background: var(--f50-accent) !important;
  border-color: transparent !important;
  color: var(--f50-on-accent) !important;
  font-weight: 600 !important;
}
.f50k-btn.primary:active:not(:disabled),
.f50v-btn.primary:active:not(:disabled),
.f50r-btn.primary:active:not(:disabled),
.f50a-btn.primary:active:not(:disabled),
.vr-btn.primary:active:not(:disabled) {
  background: var(--f50-accent-strong) !important;
}
.f50k-btn.danger, .f50v-btn.danger, .f50r-btn.danger, .f50a-btn.danger, .vr-btn.danger {
  background: var(--f50-danger-soft) !important;
  border-color: transparent !important;
  color: var(--f50-danger) !important;
}
.f50v-btn.active, .f50r-btn.active {
  background: var(--f50-accent-soft) !important;
  border-color: var(--f50-accent-border) !important;
  color: var(--f50-accent-strong) !important;
  font-weight: 600 !important;
}
.f50k-input, .f50k-select, .f50k-textarea,
.f50v-input, .f50v-select, .f50v-textarea,
.f50r-input, .f50r-select,
.vr-input, .vr-select {
  border-radius: var(--r-control) !important;
  border: 1px solid var(--f50-input-border) !important;
  background-color: var(--f50-input-bg) !important;
  color: var(--f50-text) !important;
  font-family: var(--f50-font) !important;
}
.f50k-row :is(.f50k-input, .f50k-select),
.f50k-lamp-box :is(.f50k-input, .f50k-select),
.vr-field :is(.vr-input, .vr-select) {
  background-color: var(--f50-card) !important;
  border-color: var(--f50-input-border) !important;
}
:is(.f50k-input, .f50k-select, .f50k-textarea, .f50v-input, .f50v-select, .f50v-textarea, .f50r-input, .f50r-select, .vr-input, .vr-select):hover:not(:disabled):not(:focus) {
  background-color: var(--f50-input-bg-hover) !important;
  border-color: var(--f50-input-border-hover) !important;
}
:is(.f50k-input, .f50k-select, .f50k-textarea, .f50v-input, .f50v-select, .f50v-textarea, .f50r-input, .f50r-select, .vr-input, .vr-select):focus {
  background-color: var(--f50-card) !important;
  border-color: var(--f50-focus) !important;
  box-shadow: var(--f50-focus-ring) !important;
}
.f50k-log, .f50v-log {
  background: var(--f50-bg-subtle) !important;
  color: var(--f50-text) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-log) !important;
  font-family: var(--f50-font-mono) !important;
  font-size: var(--fs-xs) !important;
  line-height: 1.55 !important;
  overscroll-behavior: contain;
}
.vr-table-wrap {
  border-radius: var(--r-data-table) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  overflow-x: auto !important;
  background: var(--f50-bg-subtle) !important;
}
.vr-table th,
.vr-table td {
  border-radius: 0 !important;
}
.vr-table th {
  background: var(--f50-table-head) !important;
  color: var(--f50-text-2) !important;
}

/* @style end addon-layout */

/* @style begin navigation-breakpoints */
/* ==========================================================================
 * 7. Desktop sidebar, tablet rail, mobile tab bar
 * ========================================================================== */
@media (max-width: 1279px) and (min-width: 1024px) {
  .f50-sider-ver .f50-dist-name { display: none; }
  .f50-sider-brand { padding: 0 12px; }
}

/* Keep the page name readable as the search and status controls take space. */
@media (max-width: 1199px) {
  .f50-crumb-sec, .f50-crumb-sep { display: none; }
}
@media (max-width: 1023px) and (min-width: 768px) {
  .f50-sider { display: none; }
  .f50-rail { display: flex; }
  .f50-rail-btn.f50-tablet-drawer-btn { display: inline-flex; }
  .f50-main { margin-left: calc(var(--f50-rail-w) + var(--f50-shell-gap)); }
  .f50-header-inner { gap: 10px; }
  .f50-search-pill { flex: 0 1 210px; min-width: 120px; }
  .f50-search-pill kbd { display: none; }
}

/* @style end navigation-breakpoints */

/* @style begin mobile-sidebar */
  .f50-rail,
/* @style end mobile-sidebar */

/* @style begin mobile-inset */
    padding-bottom: calc(var(--f50-tabbar-h) + var(--f50-shell-gap) + env(safe-area-inset-bottom, 0px));
/* @style end mobile-inset */

/* @style begin mobile-header */
  .f50-header-inner { gap: 8px; }
  body.f50-kbd-open .f50-main { padding-bottom: env(safe-area-inset-bottom, 0px); }
  .f50-nav-item, .f50-subnav-link, .f50-subhub-link, .f50-hsel-opt,
  .f50k-wrap :is(.f50k-select, .f50k-input, .f50k-swatch),
  .f50k-swatch, .f50v-ident-copy, .f50v-dtmf-btn,
  .mud .mud-btn, .mud :is(input[type="text"], input[type="number"], select):not(.f50-hsel-native),
  .mud-sms .mud-sms-scope-btn { min-height: 44px !important; }
  .f50v-dtmf-pad { grid-template-columns: repeat(4, minmax(44px, 1fr)) !important; }
  .mud-sms .mud-sms-ico-btn { width: 44px; flex-basis: 44px; height: 44px; }
  #maincontent :is(.f50r-check, .mud-tr-check label, .sim-prof-field label[for="mud-prof-plan-cutoff"]) {
    min-height: 44px;
    display: flex;
    align-items: center;
  }
  #maincontent .mud-dev-switch::before { content: ""; position: absolute; inset: -10px 0; }
  .mud-sms .mud-bub:has(.mud-del) { flex-shrink: 0; padding-right: 48px; min-height: 48px; }
  .mud-sms .mud-bub .mud-del { width: 44px; height: 44px; }

  /* The scroll panes can shrink, but the address and composer must fit. */
  @container (width <= 680px) {
    #maincontent #view .mud-sms .mud-chat {
      display: flex;
      flex-direction: column;
    }
    #maincontent #view .mud-sms .mud-sms-sidebar {
      flex: 1 0 auto;
      max-height: none;
    }
    #maincontent .mud-sms .mud-convs {
      contain: size;
      min-height: 4.5rem;
      max-height: none;
    }
    #maincontent .mud-sms .mud-conv { padding-block: 7px; }
    #maincontent #view .mud-sms .mud-thread {
      flex: 0 0 auto;
      contain: none;
      min-height: clamp(11rem, 50dvh - 11rem, 22rem);
    }
    #maincontent #view .mud-sms .mud-msgs {
      contain: size;
      min-height: 4rem;
    }
    #maincontent .mud-sms #mud-sms-text::placeholder {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* Give unused message space back to the list only in the idle inbox. */
    #maincontent .mud-sms:not(.is-select-mode):has(.mud-conv):has(#mud-sms-new:not(.on)):has(.mud-sms-peer-bar[hidden]):has(#mud-sms-msgs:empty):has(#mud-sms-num:placeholder-shown):has(#mud-sms-text:placeholder-shown)
      :is(.mud-thread, .mud-msgs) {
      min-height: 0;
      padding-block: 0;
    }
    @container (width <= 340px) {
      #maincontent .mud-sms .mud-sms-sim-btn { padding-inline: 7px; gap: 3px; }
      #maincontent .mud-sms .mud-sms-sim-mode { padding-inline: 4px; }
    }
    @media (max-height: 620px) {
      #maincontent .mud-sms .mud-sms-topbar { padding-block: 0 4px; }
      #maincontent .mud-sms .mud-sms-pane-title { padding-block: 2px; }
      #maincontent .mud-sms .mud-sms-thread-head { padding-block: 3px; }
      #maincontent .mud-sms :is(.mud-convs, .mud-msgs) { overscroll-behavior-y: auto; }
    }
  }

/* @style end mobile-header */

/* @style begin mobile-cards */
  .f50k-card, .f50v-card, .f50r-card, .f50a-card, .vr-card, .mud-card, .mud-sec { padding: var(--f50-panel-pad) !important; }

  /* The dashboard keeps ownership of every reading and of its SIM picker. */
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) {
    gap: 12px;
    padding: clamp(12px, 3.8vw, 18px);
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-hostline {
    flex-wrap: wrap;
    gap: 2px 6px;
    overflow-wrap: anywhere;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-radio {
    padding: 0;
    background: transparent;
    border: 0;
    gap: 12px;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-band--top {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px;
  }
  /* Give the carrier or upstream SSID its own full-width line. */
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) :is(.f50-hero-radio-l, .f50-hero-radio-r) {
    display: contents;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) :is(.mud-op, .f50-hero-chips) {
    grid-column: 1 / -1;
    text-align: start;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .mud-rat {
    font-size: clamp(1.0625rem, 5vw, 1.25rem);
    white-space: normal;
    overflow-wrap: anywhere;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-sig-head {
    grid-area: 1 / 2;
    justify-content: flex-end;
    max-width: 100%;
    overflow-wrap: anywhere;
  }
  @container hero-radio (max-width: 15rem) {
    #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) :is(.f50-hero-sig-head, .mud-rat) {
      grid-area: auto / 1 / auto / -1;
      justify-content: flex-start;
    }
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-band--bot {
    flex-direction: column;
    padding-block: 10px;
    border-bottom: 1px solid var(--f50-border-subtle);
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-net {
    align-items: stretch;
    gap: 6px;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) :is(.f50-hero-rates, .f50-hero-usage) {
    justify-content: space-between;
    row-gap: 4px;
    font-size: var(--fs-sm);
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-rate {
    font-size: var(--fs-lg);
    gap: 5px;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) :is(.f50-hero-usage-v, .f50-hero-rate, .f50-hero-nego-v) {
    white-space: normal;
    overflow-wrap: anywhere;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-stat {
    border: 0;
    background: transparent;
    padding: 0;
    text-align: center;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-stat-k:has(.f50-home-qr) {
    justify-content: center;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-foot {
    border: 0;
    padding: 0;
    margin: -4px 0;
  }
  #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-foot > .f50-actions,
  #maincontent .f50-hero-uplink:has(.f50-home-link-details[aria-expanded="false"]) :is(.f50-hero-chips, .f50-hero-link, .f50-hero-q, .f50-hero-usage, .f50-home-score) {
    display: none;
  }
  /* The expanded view retains the complete strings supplied by the modem. */
  #maincontent .f50-hero-uplink:has(.f50-home-link-details[aria-expanded="false"]) {
    & .f50-hero-radio { gap: 4px; }
    & .f50-hero-band--top {
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 8px;
      align-items: center;
    }
    & .mud-rat { grid-area: 1 / 1; font-size: var(--fs-lg); }
    & .mud-op {
      grid-area: 1 / 2;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    & .f50-hero-sig-head { grid-area: 1 / 3; }
    & .f50-hero-band--bot { border-top: 0; padding-block: 0 8px; }
    & .f50-hero-rate { font-size: var(--fs-md); }
    /* When no client count is available the modem reports the SSID here. */
    & #f50-hero-ap {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  @container hero-radio (max-width: 17rem) {
    #maincontent .f50-hero-uplink:has(.f50-home-link-details[aria-expanded="false"]) {
      & .f50-hero-band--top { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3px; }
      & .mud-op { grid-area: 2 / 1 / auto / -1; }
      & .f50-hero-sig-head { grid-area: 1 / 2; justify-content: flex-end; }
    }
  }
  #maincontent .f50-home-link-details,
  #maincontent .f50-home-shortcuts > :is(button, a) {
    appearance: none;
    background: transparent;
    border: 0;
    box-shadow: none;
    padding: 0;
    margin: 0;
    min-height: 44px;
    min-width: 0;
    font: inherit;
    font-weight: 500;
    color: var(--f50-accent-strong);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    cursor: pointer;
    border-radius: var(--r-inner);
  }
  #maincontent .f50-home-link-details { font-size: var(--fs-sm); }
  .f50-home-link-details::after {
    content: "";
    width: 6px;
    height: 6px;
    border-right: 1.5px solid;
    border-bottom: 1.5px solid;
    transform: translateY(-2px) rotate(45deg);
  }
  .f50-home-link-details[aria-expanded="true"]::after { transform: translateY(2px) rotate(225deg); }
  .f50-home-shortcuts {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 4.6em), 1fr));
    gap: 6px 2px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--f50-border-subtle);
    font-size: var(--fs-xs);
  }
  #maincontent .f50-home-shortcuts > :is(button, a) {
    flex-direction: column;
    overflow-wrap: anywhere;
    line-height: 1.4;
    color: var(--f50-text);
    text-decoration: none;
    text-align: center;
    white-space: normal;
  }
  .f50-home-shortcuts > :is(button, a) > span {
    display: grid;
    place-items: center;
    background: var(--f50-accent-soft);
    color: var(--f50-accent-strong);
    width: 36px;
    height: 36px;
    border-radius: 12px;
  }
  .f50-home-shortcuts svg { width: 21px; height: 21px; }
  .f50-home-shortcuts:has(> :nth-child(4)) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  @media (max-width: 17rem) {
    .f50-home-shortcuts:has(> :nth-child(4)) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .f50-home-shortcuts > :is(button, a):active > span { background: var(--f50-border); }
  @media (max-height: 600px) {
    #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts),
    #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-radio { gap: 7px; }
    #maincontent .f50-hero-uplink:has(> .f50-home-shortcuts) .f50-hero-band--bot { padding-block: 6px; }
    .f50-home-shortcuts { padding-bottom: 8px; }
  }
/* @style end mobile-cards */

/* @style begin mobile-buttons */
  .f50k-btn, .f50v-btn, .f50r-btn, .f50a-btn, .f50u-btn, .vr-btn,
/* @style end mobile-buttons */

/* @style begin mobile-inputs */
  #maincontent .mud input:not([type]),
  #maincontent .mud input[type="search"],
  #maincontent .mud #mud-at-cmd,
/* @style end mobile-inputs */

/* @style omit mobile-switch-hit-area */
