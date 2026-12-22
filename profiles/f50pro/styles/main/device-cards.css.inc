/* @style begin device-cards */
.f50-dash-bento > .mud-card {
  height: auto !important;
}
.mud-device-grid {
  align-items: start !important;
}
.mud-device-field select {
  background-color: var(--f50-input-bg) !important;
  border: 1px solid var(--f50-input-border) !important;
  border-radius: var(--r-control) !important;
  min-height: 36px !important;
  padding: 6px var(--f50-select-pad-right) 6px 12px !important;
}
.mud-device-field select:hover:not(:disabled):not(:focus) {
  background-color: var(--f50-input-bg-hover) !important;
  border-color: var(--f50-input-border-hover) !important;
}
.mud-device-field select:focus {
  background-color: var(--f50-card) !important;
  border-color: var(--f50-focus) !important;
}
#mud-at-cmd,
.mud-at-in input,
.mud-manual-cell-fields input,
.mud-manual-cell-fields select,
.mud-comp input,
.mud-comp textarea,
.mud .mud-fwd-field input:not([type="checkbox"]):not([type="radio"]),
.mud .mud-fwd-field select,
.mud .mud-fwd-field textarea,
.mud-euicc input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
.mud-euicc select {
  background-color: var(--f50-input-bg) !important;
  border: 1px solid var(--f50-input-border) !important;
  border-radius: var(--r-control) !important;
  color: var(--f50-text) !important;
}
#mud-at-cmd,
.mud-at-in input,
.mud-manual-cell-fields input,
.mud-manual-cell-fields select,
.mud-comp input,
.mud .mud-fwd-field input:not([type="checkbox"]):not([type="radio"]),
.mud .mud-fwd-field select,
.mud-euicc input:not([type="checkbox"]):not([type="radio"]):not([type="file"]),
.mud-euicc select {
  min-height: 36px !important;
}
#mud-at-cmd:focus,
.mud-at-in input:focus,
.mud-manual-cell-fields input:focus,
.mud-manual-cell-fields select:focus,
.mud-comp input:focus,
.mud-comp textarea:focus,
.mud .mud-fwd-field input:focus,
.mud .mud-fwd-field select:focus,
.mud .mud-fwd-field textarea:focus,
.mud-euicc input:not([type="file"]):focus,
.mud-euicc select:focus {
  background-color: var(--f50-card) !important;
  border-color: var(--f50-focus) !important;
  box-shadow: var(--f50-focus-ring) !important;
}
.mud-kpi {
  background: var(--f50-bg-soft) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-inner) !important;
  padding: 12px 14px !important;
}
.mud-btn:not(.mud-voice-switch) {
  min-height: 34px !important;
  border-radius: var(--r-pill) !important;
  border: 1px solid var(--f50-input-border) !important;
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text) !important;
  font-weight: 500 !important;
  transition: background-color 0.16s var(--ease-std), border-color 0.16s var(--ease-std), transform 0.12s var(--ease-std) !important;
}
.mud-btn:not(.mud-voice-switch):hover:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  border-color: var(--f50-border) !important;
  color: var(--f50-text) !important;
}
.mud-btn:not(.mud-voice-switch):active:not(:disabled) {
  transform: scale(0.98) !important;
  background: var(--f50-inset-hover) !important;
}
.mud-data-sim .mud-btn:not(.on):not(.warn):not(.mud-voice-switch) {
  background: var(--f50-card) !important;
  border-color: var(--f50-input-border) !important;
}
.mud-btn.on:not(.mud-voice-switch) {
  background: var(--f50-accent) !important;
  border-color: transparent !important;
  color: var(--f50-on-accent) !important;
  font-weight: 600 !important;
}
.mud-btn.on:not(.mud-voice-switch):hover:not(:disabled),
.mud-btn.on:not(.mud-voice-switch):focus-visible:not(:disabled) {
  background: var(--f50-accent-hover) !important;
  border-color: transparent !important;
  color: var(--f50-on-accent) !important;
}
.mud-btn.on:not(.mud-voice-switch):active:not(:disabled) {
  transform: scale(0.98) !important;
  background: var(--f50-accent-strong) !important;
  color: var(--f50-on-accent) !important;
}
.mud-btn.warn {
  background: var(--f50-danger-soft) !important;
  border-color: transparent !important;
  color: var(--f50-danger) !important;
}
.mud-btn.warn:not(.mud-voice-switch):hover:not(:disabled) {
  background: var(--f50-danger-soft) !important;
  border-color: var(--f50-danger-border) !important;
  color: var(--f50-danger-hover) !important;
}
/* State-toggle pills (.mud-toggle-btn) & Segmented mode group (.mud-lock-modes-seg):
 * decouple active configuration state from solid dark execute CTAs so state & click affordance stay unmistakable */
#maincontent .mud-btn.mud-toggle-btn:not(.mud-voice-switch) {
  gap: 8px !important;
  padding: 6px 14px !important;
  background: var(--f50-bg-soft) !important;
  border: 1px solid var(--f50-input-border) !important;
  color: var(--f50-text-2) !important;
  font-weight: 500 !important;
}
#maincontent .mud-btn.mud-toggle-btn:not(.mud-voice-switch)::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: var(--f50-text-3);
  transition: background-color 0.16s var(--ease-std);
}
#maincontent .mud-btn.mud-toggle-btn:not(.mud-voice-switch):hover:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  border-color: var(--f50-border-strong) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-btn.mud-toggle-btn.on:not(.mud-voice-switch) {
  background: var(--f50-success-soft) !important;
  border-color: var(--f50-success-border) !important;
  color: var(--f50-success) !important;
  font-weight: 600 !important;
}
#maincontent .mud-btn.mud-toggle-btn.on:not(.mud-voice-switch)::before {
  background: var(--f50-switch-on);
}
#maincontent .mud-btn.mud-toggle-btn.on:not(.mud-voice-switch):hover:not(:disabled),
#maincontent .mud-btn.mud-toggle-btn.on:not(.mud-voice-switch):focus-visible:not(:disabled) {
  background: color-mix(in srgb, var(--f50-success-soft) 72%, var(--f50-success-border)) !important;
  border-color: var(--f50-success) !important;
  color: var(--f50-success) !important;
}
#maincontent .mud-btn.mud-toggle-btn.on:not(.mud-voice-switch):active:not(:disabled) {
  background: var(--f50-success-border) !important;
  color: var(--f50-success) !important;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg {
  background: var(--f50-ch-tray);
  border: 1px solid var(--f50-border-subtle);
  border-radius: var(--r-pill);
  padding: 4px;
  gap: 4px;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn {
  border-color: transparent !important;
  background: transparent !important;
  color: var(--f50-text-2) !important;
  font-weight: 500 !important;
  box-shadow: none !important;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn:hover:not(:disabled):not(.on) {
  background: var(--f50-sim-standby) !important;
  border-color: transparent !important;
  color: var(--f50-text) !important;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn.on {
  gap: 7px !important;
  background: var(--f50-sim-mounted) !important;
  border-color: var(--f50-accent-border) !important;
  color: var(--f50-text) !important;
  font-weight: 600 !important;
  box-shadow: var(--f50-shadow-nested) !important;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn.on::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: 0 0 auto;
  background: var(--f50-accent-strong);
}
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn.on:hover:not(:disabled),
#maincontent #mud-lock-modes.mud-lock-modes-seg .mud-btn.on:focus-visible:not(:disabled) {
  background: var(--f50-card-hover) !important;
  border-color: var(--f50-focus) !important;
  color: var(--f50-text) !important;
}
@media (max-width: 480px) {
  #maincontent #mud-lock-modes.mud-lock-modes-seg {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    border-radius: var(--r-inner) !important;
  }
}
#maincontent .mud-cpu .mud-cpu-presets .mud-btn.on {
  background: var(--f50-accent-soft) !important;
  border-color: var(--f50-accent-border) !important;
  color: var(--f50-accent-strong) !important;
  font-weight: 600 !important;
}
#maincontent .mud-cpu .mud-cpu-presets .mud-btn.on:hover:not(:disabled),
#maincontent .mud-cpu .mud-cpu-presets .mud-btn.on:focus-visible:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  border-color: var(--f50-focus) !important;
  color: var(--f50-accent-strong) !important;
}
.mud-chip.on:hover:not(:disabled),
.mud-lockbtn.on:hover:not(:disabled) {
  background: var(--f50-accent-hover) !important;
  border-color: transparent !important;
  color: var(--f50-on-accent) !important;
}
.mud-chip {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-height: 28px !important;
  padding: 4px 11px !important;
  border-radius: var(--r-pill) !important;
  background: var(--f50-input-bg) !important;
  border: 1px solid var(--f50-input-border) !important;
  color: var(--f50-text) !important;
  font-family: var(--f50-font-mono) !important;
  font-size: var(--fs-2xs) !important;
  font-weight: 500 !important;
  line-height: 1.2 !important;
  transition: background-color 0.14s var(--ease-std), border-color 0.14s var(--ease-std), transform 0.12s var(--ease-std) !important;
}
.mud-chip:hover {
  background: var(--f50-input-bg-hover) !important;
  border-color: var(--f50-input-border-hover) !important;
}
.mud-chip:active {
  transform: scale(0.97) !important;
}
.mud-chip.on {
  background: var(--f50-accent) !important;
  border-color: transparent !important;
  color: var(--f50-on-accent) !important;
  font-weight: 600 !important;
}
.mud-term {
  background: var(--f50-bg-subtle) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-log) !important;
  color: var(--f50-text) !important;
}
.f50-table-wrap > .mud-scroll {
  border: 0 !important;
  border-radius: calc(var(--r-data-table) - 1px) !important;
}
.mud-scroll {
  border-radius: var(--r-data-table) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  overflow: auto !important;
  padding: 0 !important;
  background: var(--f50-bg-subtle) !important;
}
.mud-scroll th,
.mud-scroll td {
  border-radius: 0 !important;
}
.mud-table th {
  background: var(--f50-table-head) !important;
  padding: 9px 12px !important;
  border-bottom: 1px solid var(--f50-table-sep) !important;
  text-align: center !important;
}
.mud-table td { padding: 8px 12px !important; text-align: center !important; vertical-align: middle !important; }
.mud-table th:last-child,
.mud-table td:last-child { text-align: center !important; }
#maincontent .mud-sms > .mud-sec {
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
:root[data-theme="light"] #maincontent .mud-sms > .mud-sec {
  border-color: transparent !important;
}
#maincontent .mud-sms .mud-btn:not(.on):not(.warn) {
  background: var(--f50-bg-soft) !important;
  border-color: transparent !important;
  box-shadow: none !important;
}
#maincontent .mud-sms .mud-btn:not(.on):not(.warn):hover:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  border-color: transparent !important;
}
#maincontent .mud-sms .mud-chat {
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
#maincontent .mud-sms .mud-sms-sidebar,
#maincontent .mud-sms .mud-thread {
  background: var(--f50-ch-tray) !important;
  border: 0 !important;
  border-radius: var(--r-inner) !important;
  box-shadow: none !important;
  overflow: visible !important;
}
#maincontent .mud-sms .mud-sms-pane-title,
#maincontent .mud-sms .mud-sms-thread-head {
  border-bottom-color: var(--f50-border-subtle) !important;
}
#maincontent .mud-sms .mud-sms-scope-btn {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-scope-btn:hover,
#maincontent .mud-sms .mud-sms-scope-btn.is-open {
  background: var(--f50-sim-standby) !important;
}
#maincontent .mud-sms .mud-sms-scope-cur {
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-scope-alert {
  background: var(--f50-unread-dot) !important;
}
#maincontent .mud-sms .mud-sms-scope-chev {
  color: var(--f50-text-3) !important;
}
#maincontent .mud-sms .mud-sms-scope-btn.is-open .mud-sms-scope-chev {
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-sms-scope-menu,
#maincontent .mud-sms .mud-sms-sim-menu {
  border: 0 !important;
  border-radius: 14px !important;
  background: var(--f50-modal) !important;
  box-shadow: var(--f50-shadow-flyout) !important;
}
#maincontent .mud-sms .mud-sms-scope-opt,
#maincontent .mud-sms .mud-sms-sim-opt {
  border: 0 !important;
  border-radius: 10px !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-scope-opt:hover,
#maincontent .mud-sms .mud-sms-sim-opt:hover {
  background: var(--f50-bg-soft) !important;
}
#maincontent .mud-sms .mud-sms-scope-opt.is-active,
#maincontent .mud-sms .mud-sms-sim-opt.is-active {
  background: var(--f50-accent-soft) !important;
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-sms-scope-cnt {
  background: var(--f50-badge-bg) !important;
  color: var(--f50-badge-fg) !important;
}
#maincontent .mud-sms .mud-sms-scope-chk {
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-sms-sim-btn {
  border: 1px solid transparent !important;
  border-radius: 22px !important;
  background: var(--f50-sim-mounted) !important;
  box-shadow: var(--f50-shadow-nested) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-sim-btn:hover:not(.is-static),
#maincontent .mud-sms .mud-sms-sim-btn.is-open {
  background: var(--f50-sim-standby) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
#maincontent .mud-sms .mud-sms-sim-mode.is-cell {
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text-2) !important;
}
#maincontent .mud-sms .mud-sms-sim-mode.is-vowifi {
  background: var(--f50-info-soft) !important;
  color: var(--f50-info) !important;
}
#maincontent .mud-sms .mud-sms-sim-mode.is-warn {
  background: var(--f50-warning-soft) !important;
  color: var(--f50-warning) !important;
}
#maincontent .mud-sms .mud-sms-sim-chev {
  color: var(--f50-text-3) !important;
}
#maincontent .mud-sms .mud-sms-sim-btn.is-open .mud-sms-sim-chev {
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-sms-send-btn {
  border: 0 !important;
  border-radius: 999px !important;
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text-3) !important;
  box-shadow: none !important;
}
#maincontent .mud-sms .mud-sms-send-btn:hover:not(:disabled) {
  background: var(--f50-inset-hover) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-send-btn.is-ready {
  background: var(--f50-accent) !important;
  color: var(--f50-on-accent) !important;
}
#maincontent .mud-sms .mud-sms-send-btn.is-ready:hover:not(:disabled) {
  background: var(--f50-accent-hover) !important;
  color: var(--f50-on-accent) !important;
}
#maincontent .mud-sms .mud-sms-thread-head[hidden],
#maincontent .mud-sms .mud-sms-address[hidden],
#maincontent .mud-sms .mud-sms-peer-bar[hidden],
#maincontent .mud-sms .mud-sms-peer-btn[hidden],
#maincontent .mud-sms .mud-sms-remark-in[hidden],
#maincontent .mud-sms .mud-sms-scope-menu[hidden],
#maincontent .mud-sms .mud-sms-scope-alert[hidden],
#maincontent .mud-sms .mud-sms-sim-menu[hidden],
#maincontent .mud-sms .mud-sms-sim-chev[hidden] {
  display: none !important;
}
#maincontent .mud-sms .mud-sms-peer-btn {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-peer-btn:hover {
  background: var(--f50-sim-standby) !important;
}
#maincontent .mud-sms .mud-sms-ico-btn {
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
  color: var(--f50-text-2) !important;
}
#maincontent .mud-sms .mud-sms-ico-btn:hover {
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text) !important;
}
#maincontent .mud-sms .mud-sms-pane-title .mud-sms-ico-btn:hover {
  background: var(--f50-sim-standby) !important;
}
#maincontent .mud-sms .mud-sms-ico-btn.on {
  background: transparent !important;
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-sms-compose {
  border-top: 0 !important;
}
#maincontent .mud-sms .mud-conv {
  border: 0 !important;
  border-radius: 12px !important;
  background: transparent !important;
  box-shadow: none !important;
}
#maincontent .mud-sms .mud-conv:hover {
  background: var(--f50-sim-standby) !important;
}
#maincontent .mud-sms .mud-conv.sel {
  background: var(--f50-sim-mounted) !important;
  border: 0 !important;
  box-shadow: var(--f50-shadow-nested) !important;
}
#maincontent .mud-sms .mud-conv.sel .mud-conv-peer {
  color: var(--f50-accent-strong) !important;
}
#maincontent .mud-sms .mud-conv.is-unread .mud-conv-dot {
  background: var(--f50-unread-dot) !important;
}
#maincontent .mud-sms .mud-conv.is-unread .mud-conv-time {
  color: var(--f50-unread-dot) !important;
}
#maincontent .mud-sms .mud-sim-tag {
  background: var(--f50-bg-soft) !important;
  color: var(--f50-text-2) !important;
}
#maincontent .mud-sms .mud-conv.sel .mud-sim-tag {
  background: var(--f50-ch-tray) !important;
}
#maincontent .mud-sms .mud-badge {
  background: var(--f50-badge-bg) !important;
  color: var(--f50-badge-fg) !important;
}
#maincontent .mud-sms .mud-conv-time,
#maincontent .mud-sms .mud-msg-time,
#maincontent .mud-sms .mud-sms-peer-sub {
  color: var(--f50-text-3) !important;
}
#maincontent .mud-sms .mud-bub {
  border: 0 !important;
  border-radius: 14px !important;
  background: var(--f50-sim-mounted) !important;
  box-shadow: var(--f50-shadow-standby) !important;
}
#maincontent .mud-sms .mud-bub.out {
  background: var(--f50-accent) !important;
  color: var(--f50-on-accent) !important;
  box-shadow: none !important;
}
#maincontent .mud-sms .mud-sms-thread-head input,
#maincontent .mud-sms .mud-comp {
  background-color: var(--f50-sim-mounted) !important;
  border: 1px solid transparent !important;
  border-radius: 12px !important;
  color: var(--f50-text) !important;
  box-shadow: var(--f50-shadow-nested) !important;
}
#maincontent .mud-sms .mud-sms-thread-head input {
  min-height: 36px !important;
  font-size: 0.875rem !important;
  line-height: 1.4286 !important;
  padding: 7px 14px !important;
}
#maincontent .mud-sms .mud-comp {
  min-height: 44px !important;
  border-radius: 20px !important;
}
#maincontent .mud-sms .mud-comp textarea {
  flex: 0 0 auto !important;
  min-height: 42px !important;
  max-height: 152px !important;
  padding: 10px 44px 10px 14px !important;
  font-size: 0.875rem !important;
  line-height: 22px !important;
  white-space: pre-wrap !important;
  overflow-wrap: anywhere !important;
  word-break: break-all !important;
  overflow-x: hidden !important;
  border: 0 !important;
  border-radius: 20px !important;
  background: transparent !important;
  background-color: transparent !important;
  color: var(--f50-text) !important;
  box-shadow: none !important;
  outline: none !important;
}
#maincontent .mud-sms .mud-sms-thread-head input:hover:not(:disabled):not(:focus),
#maincontent .mud-sms .mud-comp:hover:not(:focus-within) {
  background-color: var(--f50-sim-mounted) !important;
  border-color: transparent !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
#maincontent .mud-sms .mud-sms-thread-head input:focus,
#maincontent .mud-sms .mud-comp:focus-within {
  background-color: var(--f50-sim-mounted) !important;
  border-color: transparent !important;
  box-shadow: var(--f50-focus-ring) !important;
}
#maincontent .mud-sms .mud-comp textarea:hover:not(:disabled):not(:focus),
#maincontent .mud-sms .mud-comp textarea:focus,
#maincontent .mud-sms .mud-comp textarea:focus-visible {
  background: transparent !important;
  background-color: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  outline: none !important;
}
@media (max-width: 640px) {
  #maincontent .mud-sms .mud-conv,
  #maincontent .mud-sms .mud-sms-thread-head input {
    border-radius: 10px !important;
  }
  #maincontent .mud-sms .mud-comp {
    border-radius: 18px !important;
  }
}
.k-card {
  border-radius: var(--r-panel) !important;
  padding: var(--f50-panel-pad) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  box-shadow: var(--f50-shadow-sm) !important;
}
.k-card .k-tile,
.k-core {
  border-radius: var(--r-inner) !important;
  border: 1px solid var(--f50-border-subtle) !important;
}
.mud-dlg-wrap { background: var(--f50-backdrop) !important; }
.mud-dlg-wrap > .mud-dlg {
  display: flex;
  flex-direction: column;
  max-height: 100%;
  overflow: auto;
}
.mud-dlg .mud-dlg-msg { min-height: 0; overflow: auto; }
.mud-dlg .mud-dlg-btns { flex: none; }
.mud-dlg {
  background: var(--f50-modal) !important;
  border: 1px solid var(--f50-border-subtle) !important;
  border-radius: var(--r-dialog) !important;
  box-shadow: var(--f50-shadow-modal) !important;
}
.mud-toast.notify {
  border: 0 !important;
  border-radius: 18px !important;
  padding: 11px 15px !important;
  background: var(--f50-modal) !important;
  color: var(--f50-text) !important;
  box-shadow: var(--f50-shadow-flyout) !important;
  cursor: pointer !important;
  gap: 11px !important;
}
.mud-toast.notify .mud-tico.is-sms {
  width: 28px !important;
  height: 28px !important;
  border-radius: 9px !important;
  background: var(--f50-accent-soft) !important;
  color: var(--f50-accent-strong) !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
}
.mud-toast.notify .mud-nb b {
  font-size: var(--fs-sm) !important;
  font-weight: 600 !important;
  color: var(--f50-text) !important;
}
.mud-toast.notify .mud-nb span {
  font-size: var(--fs-xs) !important;
  color: var(--f50-text-2) !important;
}
.mud-term, .mud-out {
  font-family: var(--f50-font-mono) !important;
  font-variant-numeric: tabular-nums;
}
#maincontent .mud-cpu .mud-cpu-badge,
#maincontent .mud-cpu .mud-cpu-metric > span,
#maincontent .mud-cpu .mud-cpu-metric small,
#maincontent .mud-cpu .mud-cpu-meta,
#maincontent .mud-cpu .mud-cpu-preset-note,
#maincontent .mud-cpu .mud-cpu-persist .mud-note,
#maincontent .mud-cpu .mud-cpu-presets .mud-btn,
#maincontent .mud-cpu .mud-cpu-table > button,
#maincontent .mud-cpu .mud-cpu-warning,
#maincontent .mud-cpu .mud-cpu-status,
#maincontent .mud-cpu .mud-note,
#maincontent .mud-euicc .eu-field-label,
#maincontent .mud-euicc .eu-profile-table th,
#maincontent .mud-euicc .eu-profile-table .eu-status,
#maincontent .mud-euicc .eu-profile-table .eu-provider,
#maincontent .mud-euicc .eu-pagination {
  font-size: var(--fs-2xs) !important;
}

/* @style end device-cards */
