/* @style begin docked-layout */
/* Two choices stay inline. Server routes paint #tabmenu before LuCI mounts
   the form, so use the same rail in the workspace and every dock target. */
@media (min-width: 1100px) and (min-height: 560px) {
  html:not(.f50-embed-modal) body:not([data-page^="admin-status-realtime"], [data-page^="admin-services-openclash"], [data-page="admin-services-tailscale"]) {
    & :is(.f50-workspace, #view > *, #view .cbi-section):has(> #tabmenu > .tabs > li:nth-child(3 of :not(.hidden, [hidden]))),
    & :is(
      #view > .cbi-map:has(> ul.cbi-tabmenu + .cbi-map-tabbed),
      #view > .cbi-map:not(.f50-map-tabbed-card, :has(> ul.cbi-tabmenu)) > .cbi-section:has(> ul.cbi-tabmenu + .cbi-section-node-tabbed):not(#cbi-dhcp-dnsmasq)
    ):has(> ul.cbi-tabmenu > li:nth-child(3 of :not(.hidden, [hidden]))) {
      display: grid !important;
      grid-template-columns: auto minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
      column-gap: 0;
      min-width: 0;
      &.f50-workspace { padding: calc(var(--f50-panel-pad) + 1px); }
      & > :not(ul.cbi-tabmenu, #tabmenu, .f50-actions-docked) { grid-column: 2; min-width: 0; }
      & > .f50-actions-docked { grid-column: 1 / -1; }
      & > #tabmenu {
        position: sticky;
        top: 0;
        align-self: start;
        grid-area: 1 / 1;
        margin: 0 !important;
      }
      & > ul.cbi-tabmenu, & > #tabmenu > .tabs {
        grid-area: 1 / 1;
        display: flex;
        flex-direction: column;
        flex-wrap: nowrap;
        width: clamp(144px, 12vw, 184px);
        min-height: 0;
        overflow: auto;
        gap: 3px;
        margin: 0 18px 0 0;
        padding: 2px 12px 2px 0;
        background: transparent;
        border: 0;
        border-right: 1px solid var(--f50-border-subtle);
        border-radius: 0;
        & > li { flex: none; }
        & > li > a {
          position: relative;
          display: flex;
          justify-content: flex-start;
          min-height: 36px;
          white-space: normal;
          overflow-wrap: anywhere;
          text-align: start;
          border-radius: var(--r-control);
          border: 0;
          padding: 6px 12px;
        }
        & > li:not(.cbi-tab, .active) > a:hover { background: var(--f50-bg-subtle); }
        & > :is(li.cbi-tab, li.active) > a {
          color: var(--f50-text);
          background: var(--f50-bg-soft);
          font-weight: 600;
          box-shadow: none;
        }
        & > :is(li.cbi-tab, li.active) > a::before {
          content: "";
          position: absolute;
          left: 0;
          width: 3px;
          height: 16px;
          border-radius: 0 3px 3px 0;
          background: var(--f50-accent);
        }
      }
      &:has(> #tabmenu) {
        grid-template-rows: none;
        align-content: start;
        & > #tabmenu.f50-tabmenu-docked > .tabs { max-height: calc(100dvh - 260px); }
      }
      /* Only one inner sidebar. A further tab group belongs to the panel. */
      & > .cbi-map-tabbed > .cbi-section[data-tab-active="true"]:has(> ul.cbi-tabmenu),
      & > .cbi-section-node-tabbed > [data-tab-active="true"] > .cbi-value > .cbi-section:has(> ul.cbi-tabmenu) {
        display: block !important;
        border-top: 0 !important;
        & > ul.cbi-tabmenu {
          flex-flow: row wrap;
          gap: 4px;
          padding: 0 0 10px !important;
          border-right: 0 !important;
          border-bottom: 1px solid var(--f50-border-subtle) !important;
          & > li { width: auto; }
          & > li > a::before { display: none; }
        }
        & > .cbi-section-node-tabbed { padding-inline-start: 0 !important; }
      }
    }
  }
}

/* Keep tabs and the original LuCI actions outside the scrollable form.
   Narrow/short viewports and pages with several independent forms retain
   document scrolling. Never constrain an embedded editor or dialog. */
@media (min-width: 768px) and (min-height: 560px) {
  /* The backup editor ships with 30 rows and its own in-panel Save button. */
  html:not(.f50-embed-modal) .f50-main:has(#view .f50-actions-docked):not(:has(
      #view > .cbi-map ~ .cbi-map,
      #view > .cbi-map:not(.f50-map-tabbed-card) > .cbi-section ~ .cbi-section,
      #view .cbi-section-node ~ .cbi-section-node ~ .f50-actions-docked)) {
    max-height: 100dvh;

    & .f50-header, & .f50-subhub { flex: none; }
    & :is(.f50-content, .f50-content-inner, .f50-workspace, #view),
    & #view > .cbi-map:has(.f50-actions-docked),
    & #view :is(.cbi-section, div):has(> .f50-actions-docked) {
      display: flex;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
    }
    & #view :has(> .f50-actions-docked) > :is(h3, .cbi-tabmenu, .cbi-section-create, .f50-actions-docked) {
      flex: none;
    }
    & #view :has(> .f50-actions-docked) > :is(.cbi-section-node, .cbi-map-tabbed) {
      overflow: auto;
      scroll-padding-block: 8px;
      scrollbar-gutter: stable;
      padding-inline-end: 8px;
      min-width: 0;
      min-height: 0;
    }
    & #view :has(> .f50-actions-docked):last-child { margin-bottom: 0 !important; }
    & #view #cbi-dhcp-dnsmasq:has(> .f50-actions-docked) {
      grid-template-rows: minmax(0, 1fr) auto auto;
    }
    & #view #cbi-dhcp-dnsmasq:has(> .f50-actions-docked) > ul.cbi-tabmenu {
      min-height: 0;
      overflow: auto;
    }
    /* Server-routed tabs can contain several sibling sections. Keep LuCI's
       direct child relationships so table actions and validation still work. */
    & #view > .f50-map-tabbed-card:has(> .f50-actions-docked):not(:has(> .cbi-map-tabbed)) {
      display: block;
      overflow: auto;
      scroll-padding-block: 8px 5rem;
    }
  }
  #view :has(> .f50-actions-docked):not(:has(> .cbi-section-node, > .cbi-map-tabbed)) > .f50-actions-docked,
  #view :has(> .cbi-section-node ~ .cbi-section-node) > .f50-actions-docked,
  html body[data-page^="admin-services-openclash"] #cbi-table-table.f50-oc-actions-docked {
    position: sticky;
    bottom: 0;
    z-index: 10;
    background: var(--f50-card) !important;
    padding-bottom: var(--f50-shell-gap) !important;
  }
}

/* The active firewall section owns scrolling. Leave the actions and the
 * navigation outside it, also when there are many configured zones. */
#view > #cbi-firewall:has(> #tabmenu .f50-firewall-zones) {
  & > :is(#cbi-firewall-defaults, #cbi-firewall-zone)[hidden],
  & > #cbi-firewall-zone > h3:first-child { display: none; }
}
@media (min-width: 768px) and (min-height: 560px) {
  html:not(.f50-embed-modal) .f50-main:has(#view .f50-actions-docked) #view > #cbi-firewall.f50-map-tabbed-card:has(> #tabmenu .f50-firewall-zones) {
    display: flex;
    flex-direction: column;
    grid-template-rows: minmax(0, 1fr) auto;
    overflow: visible;
    & > #tabmenu { flex: none; }
    & > .cbi-section:not([hidden]) {
      min-height: 0;
      overflow: auto;
      scroll-padding-block: 8px;
    }
    & > .f50-actions-docked { position: static; padding-bottom: 0 !important; }
  }
}

/* Give long lists and editors the space left by the actual headings, tabs
 * and actions. Only a pane that can scroll internally grows to fill it. */
@media (min-width: 768px) and (min-height: 560px) {
  body:is([data-page="admin-system-startup"], [data-page="admin-system-crontab"],
          [data-page="admin-system-flash"]:has(#view [data-tab="config"][data-tab-active="true"]),
          [data-page^="admin-status-routes"]:has(#view [data-tab-active="true"] .f50-table-tools [aria-expanded="true"])) {
    & :is(.f50-content, .f50-content-inner, .f50-workspace, #view),
    & #view :is(div, p):has(> .cbi-tabmenu, > [data-tab-active="true"], > textarea),
    & #view .cbi-section[data-tab-active="true"],
    & #view [data-tab="config"] :is(.cbi-section-node, .cbi-value, .cbi-value-field):has(textarea) {
      display: flex;
      flex-direction: column;
      flex: 1 0 auto;
      min-width: 0;
    }
    & #view, & #view > :last-child, & #view .cbi-section[data-tab-active="true"] > p:has(textarea) {
      margin-bottom: 0 !important;
    }
    & #view :is(textarea, .f50-obs-scroll[data-f50-report]) {
      flex: 1 0 110px;
      min-height: 110px;
      min-width: 0;
      max-height: none;
      height: auto;
      contain: size;
      overflow: auto;
    }
    & #view textarea { resize: none; width: 100%; }
    & #view .cbi-section[data-tab$="routing"] > .f50-obs-scroll[data-f50-report] {
      min-height: 64px;
      flex-basis: 64px;
      max-height: none;
    }
  }
  body[data-page="admin-system-f50pro-addons"] {
    & :is(.f50-content, .f50-content-inner, .f50-workspace, #view, .f50a-wrap, .f50a-card) {
      display: flex;
      flex-direction: column;
      flex: 1 0 auto;
      min-width: 0;
      margin-bottom: 0 !important;
    }
    & .f50a-card > :is(.f50a-groups, .f50a-maintenance) {
      flex: 1 0 112px;
      min-height: 112px;
      contain: size;
      overflow: auto;
      scroll-padding-block: 8px;
    }
  }
  body[data-page="admin-system-package-manager"] {
    & :is(.f50-content, .f50-content-inner, .f50-workspace, #view) {
      display: flex;
      flex-direction: column;
      flex: 1 0 auto;
      min-width: 0;
    }
    & #view > .cbi-section:has(#packages) {
      flex: 1 0 auto;
      & > .f50-obs-scroll {
        min-height: 108px;
        min-width: 0;
        max-height: none;
        contain: size;
      }
    }
  }
}

/* @style end docked-layout */

/* @style begin scroll-panes */

/* Workspaces with a scrollable pane can consume the remaining viewport.
 * Only the pane shrinks. Preserve natural page scrolling for large forms,
 * warnings, enlarged text, narrow layouts and very short windows. */
body:is([data-page="admin-modem-sms"], [data-page="admin-modem-at"],
        [data-page="admin-status-logs-syslog"], [data-page="admin-status-logs-dmesg"],
        [data-page="admin-status-processes"])
  :is(.f50-content, .f50-content-inner, .f50-workspace, #view),
#view > .mud-sms, #view > .mud-sms > .mud-sec, #view > #content_syslog,
body[data-page="admin-modem-at"] #view :is(.mud, .mud-sec, .mud-sec > div:has(> .mud-at-grid)),
body[data-page="admin-status-processes"] #view > .cbi-section:has(> .f50-obs-scroll) {
  display: flex;
  flex-direction: column;
  flex: 1 0 auto;
  min-width: 0;
}
#maincontent .mud-sms .mud-chat {
  flex: 1 0 auto;
  height: auto;
  min-height: max(280px, 17rem);
  contain: size;
  grid-template-rows: minmax(0, 1fr);
}
#maincontent .mud-sms .mud-msgs { min-height: 0; max-height: none; }
#maincontent .mud-sms .mud-convs { overscroll-behavior: contain; }
@container (width <= 680px) {
  #maincontent .mud-sms .mud-chat {
    contain: none;
    min-height: 0;
    grid-template-rows: auto minmax(0, 1fr);
  }
  #maincontent .mud-sms .mud-thread {
    contain: size;
    min-height: clamp(15rem, 29dvh, 27rem);
    max-height: none;
  }
  #maincontent .mud-sms:not(.is-select-mode) .mud-sms-sidebar { max-height: clamp(9rem, 21dvh, 14rem); }
}
#maincontent #view > #content_syslog,
body[data-page="admin-status-processes"] #view > .cbi-section:has(> .f50-obs-scroll) {
  margin-bottom: 0;
}
#maincontent #content_syslog > #syslog,
body[data-page="admin-status-processes"] #view > .cbi-section > .f50-obs-scroll {
  flex: 1 0 12rem;
  min-height: 12rem;
  max-height: none;
  height: auto !important;
  contain: size;
}
#view .mud-at-grid {
  flex: 1 0 auto;
  grid-template-rows: minmax(12rem, 1fr) auto;
}
#view .mud-at-grid .mud-term {
  height: auto;
  min-height: 12rem;
  contain: size;
}
#view .mud-at-grid .mud-at-history { min-height: 0; }
@media (min-width: 701px) {
  #view .mud-at-grid:has(#mud-at-hist > [data-cmd]:nth-child(12)) {
    grid-template-rows: minmax(12rem, 1fr);
  }
  #view .mud-at-history:has(#mud-at-hist > [data-cmd]:nth-child(12)) {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    contain: size;
  }
  #view .mud-at-history #mud-at-hist:has(> [data-cmd]:nth-child(12)) {
    min-height: 0;
    max-height: none;
  }
}
@media (min-width: 768px) {
  body[data-page="admin-modem-traffic"] :is(.f50-content, .f50-content-inner, .f50-workspace, #view),
  #view > .mud-traffic {
    display: flex;
    flex-direction: column;
    flex: 1 0 auto;
    min-width: 0;
  }
  #view .mud-traffic .mud-tr-daily-card .mud-tr-scroll { min-height: 7rem; }
  /* In normal use, prioritise the daily table over the two setup cards. */
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: auto minmax(11.5rem, 1fr) auto;
  }
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) > .mud-tr-grid {
    display: contents;
  }
  #view .mud-traffic .mud-tr-overview {
    grid-column: 1 / -1;
    margin-block: 0 !important;
  }
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) .mud-tr-daily-card {
    grid-column: 1 / -1;
    grid-row: 2;
  }
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) .mud-tr-config-card {
    grid-column: 1;
  }
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) .mud-tr-months-card {
    grid-column: 2;
    margin-block: 0 !important;
  }
  #view .mud-traffic:has(.mud-tr-config-card.f50-card-folded):has(.mud-tr-months-card.f50-card-folded) .mud-tr-daily-card .mud-tr-scroll {
    contain: size;
    max-height: none;
  }
}

@media (min-width: 1024px) and (max-height: 720px) {
  #maincontent .mud-fwd .fwd-head { padding-bottom: 8px; margin-bottom: 8px; }
  #maincontent .mud-fwd .fwd-grid > .fwd-card { padding-block: 10px !important; }
  #maincontent .mud-fwd .fwd-grid > .fwd-card .fwd-row { padding-block: 4px; }
}
@media (min-width: 768px) and (max-height: 765px) {
  #view .mud-traffic .mud-tr-daily-card { padding-block: 9px !important; }
  #view .mud-traffic .mud-tr-card-head { margin-bottom: 7px; }
  #view .mud-traffic .mud-tr-kpi { padding-block: 7px; }
  #view .mud-traffic .mud-tr-kpi b { margin-block: 3px; }
  #view .mud-traffic .mud-tr-meter-box { margin-top: 8px; padding-top: 8px; }
  #view .mud-traffic .mud-tr-head { margin-bottom: 8px; }
  #view .mud-traffic .mud-tr-overview { padding-block: 10px !important; }
}
/* @style end scroll-panes */
