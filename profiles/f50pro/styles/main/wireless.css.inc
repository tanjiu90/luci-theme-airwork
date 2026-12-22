/* @style begin wireless */
/* Custom Views Surface Alignment */
/* LuCI owns the wireless controls and refreshes their live values every 5s. */
body[data-page="admin-network-wireless"] #view {
  & > .cbi-map > .cbi-tblsection,
  & > .cbi-section:has(#wifi_assoclist_table) {
    container-type: inline-size;
    min-width: 0;
  }
  & .cbi-section-table:has(tr[data-wlan]) {
    display: block;
    margin: 0;
    background: var(--f50-card);
    & > tbody { display: block; }
  }
  & tr[data-wlan] {
    display: grid;
    grid-template-columns: minmax(0, 1fr) max-content;
    align-items: center;
    gap: 0 24px;
    margin: 0;
    border: 0;
    border-radius: 0;
    padding: 6px 14px;
    border-bottom: 1px solid var(--f50-border-subtle);
    &:last-child { border-bottom: 0; border-radius: 0 0 var(--r-data-table) var(--r-data-table); }
    &[data-wlan="radio"] { background: var(--f50-bg-subtle); }
    &:first-child { border-radius: var(--r-data-table) var(--r-data-table) 0 0; }
    & > td {
      display: block;
      min-width: 0;
      padding: 0;
      border: 0;
      background: transparent;
    }
    & > [data-name="_badge"] { display: contents; }
    & > [data-name="_badge"] > div {
      grid-area: 2 / 2;
      text-align: end;
    }
    & > [data-name="_stat"] {
      grid-area: 2 / 1;
      color: var(--f50-text-2);
      overflow-wrap: anywhere;
      line-height: 1.65;
      & .nowrap { white-space: normal; }
      & strong { font-weight: 500; }
      & big { font-size: 1em; }
    }
    & > [data-name="_stat"], & > [data-name="_badge"] > div {
      padding-block: 6px;
      border-top: 1px solid var(--f50-border-subtle);
    }
    &:has(.f50-wlan-summary[aria-expanded="false"]) {
      & > [data-name="_stat"], & > [data-name="_badge"] > div { display: none; }
    }
    /* LuCI writes pixel widths on every poll, even after the grid reflows. */
    & > .cbi-section-actions { grid-area: 1 / 2; width: auto !important; min-width: 0 !important; }
    & > .cbi-section-actions > div {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 6px;
    }
    & .cbi-section-actions button { min-width: 50px; margin: 0; }
  }
  & .f50-wlan-summary {
    grid-area: 1 / 1;
    display: grid;
    grid-template-columns: clamp(132px, 18%, 210px) minmax(0, 1.5fr) minmax(92px, 1fr) 54px;
    align-items: center;
    gap: 0 12px;
    min-width: 0;
    min-height: 48px;
    border: 0;
    border-radius: var(--r-control);
    padding: 4px 0;
    background: none;
    color: var(--f50-text);
    cursor: pointer;
    text-align: start;
    font: inherit;
    white-space: normal;
    &:hover .f50-wlan-more { color: var(--f50-link); }
    &:focus-visible { outline: 2px solid var(--f50-focus); outline-offset: 2px; }
  }
  & .f50-radio-role, & .f50-wlan-more, & .f50-wlan-state {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: var(--f50-text-2);
    font-size: var(--fs-sm);
    font-weight: 500;
  }
  & .f50-radio-role svg {
    width: 18px;
    height: 18px;
    flex: none;
    color: var(--f50-accent-strong);
  }
  & .f50-wlan-info {
    display: grid;
    min-width: 0;
    overflow-wrap: anywhere;
    line-height: 1.5;
    font-size: var(--fs-md);
    font-weight: 600;
    & bdi { white-space: pre-wrap; }
    & small { color: var(--f50-text-2); font-size: var(--fs-xs); font-weight: 400; }
  }
  & .f50-wlan-state::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
  & .is-up .f50-wlan-state { color: var(--f50-success); }
  & .f50-wlan-more { justify-self: end; padding-inline-end: 3px; }
  & .f50-wlan-more::after {
    content: "";
    width: 6px;
    height: 6px;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: translateY(-2px) rotate(45deg);
  }
  & .f50-wlan-summary[aria-expanded="true"] .f50-wlan-more::after {
    transform: translateY(2px) rotate(225deg);
  }
  & > .cbi-section:has(#wifi_assoclist_table) {
    margin-bottom: 0;
    & > h3 { display: flex; align-items: center; margin: 0 0 6px; gap: 12px; }
    & > .f50-obs-scroll {
      min-height: 0;
      margin: 0;
      &:has(> .f50-region-hidden) { display: none; }
    }
    & > .f50-actions-docked { margin-top: 10px !important; padding: 10px 0 0 !important; }
    & .f50-wlan-count { color: var(--f50-text-2); font-size: var(--fs-sm); }
    & .f50-wlan-params {
      flex: none;
      min-height: 44px;
      border: 0;
      background: none;
      padding: 0;
      font-size: var(--fs-sm);
      color: var(--f50-link);
      cursor: pointer;
    }
    & [data-fold="stations"][aria-expanded="false"] + .f50-wlan-params,
    & .f50-wlan-params[hidden] { display: none; }
  }
}
#wifi_assoclist_table {
  & .f50-wlan-peer > td { white-space: normal; overflow-wrap: anywhere; }
  & .f50-wlan-peer .ifacebadge[data-ssid] {
    background: none;
    padding: 0;
    border: 0;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  & .f50-wlan-ssid { font-weight: 600; white-space: pre-wrap; }
  & .f50-wlan-rate { display: block; white-space: nowrap; }
  &:not(.f50-wlan-full) .f50-wlan-peer {
    & .ifacebadge[data-ssid] > :is(img, span):not(.zonebadge),
    & td:nth-child(5) > span:first-child { display: none; }
  }
  &.f50-wlan-full :is(.f50-wlan-ssid, .f50-wlan-rate) { display: none; }
}
/* Let the sections scroll together when the viewport cannot fit a station.
   Otherwise a flex item can shrink to just its borders under a tall overview. */
@media (min-width: 768px) and (min-height: 560px) {
  body[data-page="admin-network-wireless"] .f50-main #maincontent #view:has(#wifi_assoclist_table) {
    overflow-y: auto;
    scroll-padding-block: 8px 72px;
    & > .cbi-map { flex: none; }
    & > .cbi-section:has(#wifi_assoclist_table) {
      flex: 0 1 auto;
      & > .f50-obs-scroll { min-height: 96px; }
      &:has([data-fold="stations"][aria-expanded="true"]) { min-height: var(--f50-wlan-list-min, 232px); }
      &:has([data-fold="stations"][aria-expanded="false"]) { flex: none; }
    }
  }
}
@media (min-width: 768px) and (max-height: 650px) {
  body[data-page="admin-network-wireless"] #view {
    --f50-wlan-list-min: 220px;
    & tr[data-wlan] { padding-block: 2px; }
    & > .cbi-map > .cbi-section { margin-bottom: 12px; padding-block: 10px; }
    & > .cbi-map > .cbi-section > h3 { margin-bottom: 8px; }
    & > .cbi-section:has(#wifi_assoclist_table) { padding-block: 8px; }
  }
}
@media (min-width: 768px) and (max-height: 603px) {
  body[data-page="admin-network-wireless"] #view {
    --f50-wlan-list-min: 206px;
    & tr[data-wlan] { padding-block: 0; }
    & .f50-wlan-summary { min-height: 44px; padding-block: 1px; }
    & > .cbi-map > .cbi-section { margin-bottom: 8px; padding-block: 6px; }
    & > .cbi-map > .cbi-section > h3 { margin-bottom: 4px; }
    & > .cbi-section:has(#wifi_assoclist_table) > h3 { margin-bottom: 0; }
  }
}
@container (max-width: 620px) {
  body[data-page="admin-network-wireless"] #view tr[data-wlan] {
    grid-template-columns: minmax(0, 1fr);
    padding: 8px 12px;
    & > .td { text-align: start; padding: 0 !important; }
    & > [data-name="_badge"] > div { grid-area: 2 / 1; text-align: start; }
    & > [data-name="_stat"] { grid-area: 3 / 1; border: 0; padding-top: 0; }
    & > .cbi-section-actions {
      grid-area: 4 / 1;
      margin-top: 10px;
      width: 100% !important;
      border: 0 !important;
    }
    & > .cbi-section-actions > div { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
    & .cbi-section-actions button { min-height: 38px; padding-inline: 3px; white-space: normal; overflow-wrap: anywhere; }
    & .f50-wlan-summary { grid-template-columns: 116px minmax(0, 1fr) 84px 50px; }
  }
}
@container (min-width: 621px) and (max-width: 900px) {
  #wifi_assoclist_table :is(th, td) { padding-inline: 6px; }
}
@container (max-width: 620px) {
  #wifi_assoclist_table:has(.f50-wlan-peer) {
    display: block;
    & .tr.table-titles { display: none; }
    & .f50-wlan-peer {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      align-items: center;
      gap: 4px 8px;
      padding: 12px;
      border-bottom: 1px solid var(--f50-border-subtle);
      &:last-child { border: 0; }
      & > td { display: block; padding: 0; border: 0; text-align: start !important; }
      & > td:nth-child(1) { grid-area: 1 / 1; }
      & > td:nth-child(2) { grid-area: 3 / 1 / auto / -1; color: var(--f50-text-2); }
      & > td:nth-child(3) { grid-area: 2 / 1 / auto / -1; }
      & > td:nth-child(4) { grid-area: 1 / 2; }
      & > td:nth-child(5) { grid-area: 4 / 1; }
      & > td:nth-child(6) { grid-area: 4 / 2; justify-self: end; }
      & .f50-wlan-rate { white-space: normal; }
    }
  }
}
@container (max-width: 500px) {
  body[data-page="admin-network-wireless"] #view tr[data-wlan] .f50-wlan-summary {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 6px;
    & .f50-wlan-info { grid-area: 2 / 1; }
    & .f50-wlan-state { grid-area: 1 / 2; justify-self: end; }
    & .f50-wlan-more { grid-area: 2 / 2; }
  }
}
#view .f50-share-ap[aria-busy] { cursor: progress; opacity: .6; }
#view .cbi-tblsection > .f50-share-ap { margin-bottom: var(--sp-3); }
#maincontent .f50-hero-stat:has(.f50-home-qr) { position: relative; min-height: 44px; }
#maincontent .f50-hero-stat-k:has(.f50-home-qr) {
  display: flex;
  align-items: center;
  justify-content: inherit;
  gap: 5px;
}
#maincontent button.f50-home-qr {
  display: inline-flex;
  flex: none;
  position: static;
  padding: 0;
  border: 0;
  width: 18px;
  min-width: 0;
  height: 18px;
  min-height: 0;
  background: transparent;
  color: var(--f50-accent-strong);
  box-shadow: none;
  cursor: pointer;
}
.f50-home-qr svg { width: 100%; height: 100%; }
#maincontent button.f50-home-qr::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: var(--r-inner);
}
#maincontent button.f50-home-qr:is(:hover, :focus-visible)::after { outline: 1px solid currentColor; }
#maincontent button.f50-home-qr[aria-busy] { opacity: .65; cursor: progress; }
/* @style end wireless */
