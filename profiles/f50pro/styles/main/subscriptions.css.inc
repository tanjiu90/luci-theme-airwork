/* @style begin plugin-font */
  font-family: var(--f50-font) !important;
/* @style end plugin-font */

/* @style begin mask */
html body[data-page^="admin-services-openclash"] #cbi-openclash-config_subscribe td[data-name="address"]:not(.is-revealed) textarea.f50-oc-sub-raw {
  display: none !important;
}
/* @style end mask */

/* @style begin edit-frame */
.f50-oc-edit-wrap {
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: min(680px, 76vh);
  height: min(680px, 76dvh);
  flex: 1 1 auto;
}
.f50-oc-edit-frame {
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  flex: 1 1 auto;
  border: 0;
  background: var(--f50-card);
}
html.f50-embed-modal .f50-rail,
html.f50-embed-modal .f50-sider,
html.f50-embed-modal .f50-header,
html.f50-embed-modal #modemenu,
html.f50-embed-modal .f50-mobile-tabbar,
html.f50-embed-modal #f50-mobile-tabbar,
html.f50-embed-modal .f50-subhub,
html.f50-embed-modal #f50-subhub,
html.f50-embed-modal #tabmenu,
html.f50-embed-modal #tab-header,
html.f50-embed-modal .oc #tab-header,
html.f50-embed-modal .cbi-map-descr {
  display: none !important;
}
/* @style end edit-frame */
