/* @style begin hidden-tables */
.f50-obs-scroll:has(> :only-child:is([hidden], .hidden, [data-tab-title]:not([data-tab-active="true"]), [style*="display: none"], [style*="display:none"])) {
  display: none;
}
/* @style end hidden-tables */

/* @style begin report-tools */
/* A report owns its heading and search, even when the table scrolls. */
#view .f50-table-tools {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 12px;
  margin: 0;
  min-width: 0;
  flex: none;
  & > button.f50-disclosure { flex: 1 1 auto; width: auto; }
  & > input[type="search"] {
    margin-inline-start: auto;
    width: min(100%, 17rem);
    min-width: 0;
    min-height: 32px;
    font-size: var(--fs-sm);
  }
  & > button[aria-expanded="false"] ~ input { display: none; }
}
.f50-row-count {
  font-size: var(--fs-sm);
  color: var(--f50-text-2);
  font-weight: 400;
  font-variant-numeric: tabular-nums;
}
#view .f50-obs-scroll[data-f50-report] {
  & .f50-no-match { display: none !important; }
  & .f50-report-empty { padding: 16px; margin: 0; text-align: center; color: var(--f50-text-2); }
}
#view .cbi-section[data-tab$="routing"] {
  & > .f50-table-tools:not(:first-child) { border-top: 1px solid var(--f50-border-subtle); }
  & > .f50-obs-scroll[data-f50-report] {
    max-height: clamp(164px, 100dvh - 394px, 840px);
    margin: 0 0 8px;
    & :is(td, .td) { font-variant-numeric: tabular-nums; }
  }
}
#view .f50-obs-scroll[data-f50-report="init"] { max-height: clamp(170px, 100dvh - 342px, 840px); }
#view .f50-disclosure[data-fold="connections"] { font-weight: 600; color: var(--f50-text); }
@media (max-width: 600px) {
  #view .f50-table-tools > input[type="search"] {
    width: 100%;
    min-height: 40px;
    margin-bottom: 8px;
  }
}

/* @style end report-tools */

/* @style begin status-groups */
/* ---- status/overview Zero-Void 12-Col Apple Bento Layout ---- */
/* @style end status-groups */

/* @style omit network-frame */

/* @style begin network-inset */
  padding: 12px 14px !important;
/* @style end network-inset */

/* @style begin port-frame */
  padding: 12px;
  background: var(--f50-bg-subtle);
  border: 1px solid var(--f50-border-subtle);
  border-radius: var(--r-inner);
/* @style end port-frame */

/* @style begin realtime-spacing */
  margin: 0;
/* @style end realtime-spacing */

/* @style begin realtime-plots */
/* The shell already reserves the bottom inset. Let the plot take the space
 * left by the toolbar, interface picker, time scale and actual summary rows. */
body[data-page^="admin-status-realtime"] {
  & #view .cbi-section:has(> div > .f50-plot) > br { display: none; }
  & #view .cbi-section > .right:has(> small) {
    margin: 6px 0 10px;
    line-height: 1.35;
  }
  & #view .cbi-section > .table { margin: 0; }
  & #view .cbi-section > .f50-disclosure-inline { margin-top: 8px; }
  & .f50-plot { display: block; }
  & .f50-plot polyline { vector-effect: non-scaling-stroke; }
  & #view .cbi-section > .table + br + div:has(> .f50-plot) { margin-top: 12px; }
}
@media (min-width: 768px) and (min-height: 560px) {
  body[data-page^="admin-status-realtime"] {
    & :is(.f50-content, .f50-content-inner, .f50-workspace, #view),
    & #view > #map, & #map > div:has(> .cbi-section),
    & #map .cbi-section:not([data-tab-title], [hidden]):has(> div > .f50-plot),
    & #map .cbi-section[data-tab-active="true"]:has(> div > .f50-plot) {
      display: flex;
      flex-direction: column;
      flex: 1 0 auto;
      min-width: 0;
    }
    & #map .cbi-section > div:has(> .f50-plot) {
      position: relative;
      flex: 1 0 132px;
      min-height: 132px;
      height: auto !important;
    }
    & #map .f50-plot { position: absolute; inset: 0; }
    & #map .cbi-section > .table .td {
      padding-block: clamp(6px, 1.1dvh, 11px);
      font-variant-numeric: tabular-nums;
    }
  }
}
@media (min-width: 768px) and (min-height: 560px) {
  body[data-page="admin-status-realtime-wireless"] {
    & #map .cbi-section[data-tab-active="true"]:has(> div > .f50-plot #rate) {
      display: grid;
      grid-auto-flow: column;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      grid-template-rows: minmax(132px, 1fr) auto auto;
      column-gap: var(--sp-4);
    }
    & #map .cbi-section > .table + br + div:has(> .f50-plot) { margin-top: 0; }
    & #map .cbi-section > .table {
      height: 100%;
      table-layout: auto !important;
    }
    & #map .cbi-section > .table .td { vertical-align: middle; padding-inline: 6px; }
    & #map .cbi-section > .cbi-section-create:empty { display: none; }
  }
}
@media (max-width: 767px) {
  body[data-page^="admin-status-realtime"] #map .cbi-section {
    & > div:has(> .f50-plot) { height: clamp(164px, 28dvh, 260px) !important; }
    & > .table, & > .table tbody { display: block; }
    & > .table .tr {
      display: grid;
      grid-auto-flow: column;
      grid-template-columns: 1.35fr 1fr 1fr;
      grid-template-rows: auto auto;
      padding-block: 5px;
    }
    & > .table .td {
      display: block;
      min-width: 0;
      width: auto;
      padding: 3px;
      border: 0;
      text-align: center;
      font-size: var(--fs-xs);
      overflow-wrap: anywhere;
    }
    & > .table .tr + .tr { border-top: 1px solid var(--f50-border-subtle); }
  }
}
@media (min-width: 960px) and (min-height: 560px) {
  body[data-page="admin-status-realtime-connections"] #map .cbi-section:has(> [data-fold="connections"][aria-expanded="true"]):has(> div > .f50-plot) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(370px, 45%);
    grid-template-rows: minmax(98px, 18dvh) auto auto auto minmax(70px, 1fr);
    column-gap: var(--sp-4);
    & > div:has(> .f50-plot) { min-height: 98px; }
    & > .right { margin-bottom: 0; }
    & > .table {
      grid-area: 1 / 2 / 3 / 3;
      height: 100%;
      table-layout: auto !important;
    }
    & > .table .td { padding: 5px; vertical-align: middle; }
    & > :is(.f50-disclosure-inline, #settings-row, .cbi-section-node) { grid-column: 1 / -1; }
    & > #settings-row { margin-block: 4px 8px; }
    & > .cbi-section-node {
      position: relative;
      min-height: 0;
      min-width: 0;
    }
    & > .cbi-section-node > .f50-obs-scroll {
      position: absolute;
      inset: 0;
      max-height: none;
    }
  }
}
/* @style end realtime-plots */

/* @style omit status-notifications */

/* @style begin interfaces */
/* A hidden, absolutely positioned tooltip must not widen the scroll port. */
@media (max-width: 767px) {
  #view .ifacebox .cbi-tooltip-container:not(:hover, :focus-within) .cbi-tooltip { display: none; }
  #view .cbi-section-table-row:has(.ifacebox) > .cbi-value-field > div {
    min-width: 0;
    max-width: 100%;
  }
  #view .cbi-section-table-row:has(.ifacebox) > .cbi-value-field > div > .nowrap {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
@media (min-width: 768px) and (max-width: 1240px) {
  #view .cbi-section-table-row:has(.ifacebox) > td {
    padding-inline: 6px;
  }
  #view .cbi-section-table-row:has(.ifacebox) > .cbi-value-field > div > .nowrap {
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
.ifacebox {
  display: inline-flex;
  flex-direction: column;
  border: 1px solid var(--f50-border);
  border-radius: var(--r-control);
  overflow: visible;
  background: var(--f50-card);
  margin: 0 8px 6px 0;
  min-width: 112px;
}
.ifacebox-head {
  padding: 4px 10px;
  background: var(--f50-table-head);
  font-size: var(--fs-2xs);
  font-weight: 600;
  border-bottom: 1px solid var(--f50-border);
  border-radius: calc(var(--r-control) - 1px) calc(var(--r-control) - 1px) 0 0;
}
.ifacebox-head[style*="background"] { color: #141A33; }
/* LuCI supplies the firewall zone colour inline. Keep that colour visible
   while giving the interface name and values priority over the field labels. */
@media (prefers-contrast: no-preference) and (forced-colors: none) {
  #view .table:has(.cbi-value-field .ifacebox) {
    --f50-table-sep: var(--f50-border-subtle);
    background: var(--f50-card);
    border-color: transparent;
  }
  #view .cbi-value-field .ifacebox-head[style*="background"] {
    box-shadow: inset 0 0 0 5rem color-mix(in srgb, var(--f50-card) 74%, transparent);
    color: var(--f50-text);
  }
  #view .cbi-section-table-row:has(.ifacebox) > .cbi-value-field > div > .nowrap > strong {
    color: var(--f50-text-2);
    font-weight: 400;
  }
}
/* @style end interfaces */

/* @style begin leases */
/* Keep a lease table with its heading. LuCI owns the table and Add control. */
#view #cbi-dhcp-__leases__.cbi-section-node {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
#view #cbi-dhcp-__leases__.cbi-section-node > .cbi-value {
  display: block;
  margin: 0;
  padding: 0;
  min-width: 0;
  border: 0;
}
#view #cbi-dhcp-host:has(> .f50-lease-title) {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  container-type: inline-size;
  align-items: center;
  gap: 8px 14px;
  margin: 0;
  padding: 0;
  border: 0 !important;
  background: transparent !important;
  box-shadow: none;
}
#view #cbi-dhcp-host > :is(.cbi-section-descr, .cbi-section-table) {
  grid-column: 1 / -1;
  min-width: 0;
  margin: 0;
}
@container (max-width: 930px) {
  #view #cbi-dhcp-host > .cbi-section-table {
    display: block;
    overflow-x: auto;
  }
}
#view #cbi-dhcp-host > .cbi-section-create {
  grid-area: 1 / 3;
  margin: 0;
  padding: 0;
}
#view #cbi-dhcp-host > .f50-disclosure {
  width: fit-content;
  min-height: 34px;
}
#view #cbi-dhcp-host > .f50-lease-title,
#view .cbi-value > h4:has(+ .f50-obs-scroll) {
  font-size: var(--fs-body);
  font-weight: 600;
  line-height: 1.5;
  margin: 0;
  padding: 0;
}
#view .cbi-value > h4 + .f50-obs-scroll {
  margin: 8px 0 0;
}
#view #cbi-dhcp-__leases__ .f50-obs-scroll {
  max-height: none;
}
/* An empty address family needs only its title and LuCI's own empty state.
   The standard headers return as soon as a real lease replaces the placeholder. */
#view #cbi-dhcp-__leases__.cbi-section-node > .cbi-value:has(> .f50-obs-scroll tr.placeholder) {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 14px;
  & > .f50-obs-scroll {
    margin: 0;
    width: auto;
    border: 0;
    background: transparent;
    & .table { display: block; min-width: 0; }
    & .table-titles { display: none; }
    & tr.placeholder td {
      padding: 0;
      border: 0;
      color: var(--f50-text-2);
      background: transparent;
    }
  }
}
@media (max-width: 767px) {
  #view #cbi-dhcp-host > .f50-disclosure { min-height: 44px; }
  #view #cbi-dhcp-host:has(> .f50-lease-title) { column-gap: 8px; }
}

/* @style end leases */
