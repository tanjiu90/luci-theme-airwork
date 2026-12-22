/* @style begin locks */
/* Modem Locks Adaptive Responsive Bento Containers */
#maincontent .mud-locks {
  display: flex;
  flex-direction: column;
  gap: var(--f50-gap, 16px);
  width: 100%;
  max-width: var(--f50-page-max, 1440px);
  margin: 0 auto;
}
#maincontent .mud-locks > .mud-hero,
#maincontent .mud-locks > .mud-sec,
#maincontent .mud-locks > .mud-lock-pair {
  margin: 0 !important;
  width: 100%;
}
#maincontent .mud-locks .mud-sec > h3::before {
  display: none !important;
}
#maincontent .mud-lock-signal {
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 8px;
  color: var(--f50-text-2);
  font-size: var(--fs-sm);
}
#maincontent .mud-lock-signal .mud-rsrp { font-size: var(--fs-hero); }
#maincontent .mud-lock-signal .mud-rsrp small { font-size: var(--fs-body); }
#maincontent .mud-locks #mud-lock-refresh {
  margin-inline-start: auto;
  font-size: var(--fs-sm);
  font-weight: 500;
  letter-spacing: normal;
}
#maincontent .mud-locks .mud-lock-mode-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
  gap: 12px clamp(16px, 3vw, 48px);
  align-items: center;
}
#maincontent #mud-lock-modes.mud-lock-modes-seg {
  grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
  max-width: none !important;
  width: 100%;
  margin: 0;
}
#maincontent .mud-locks .mud-lock-mode-main > .mud-note { margin: 10px 4px 0; }
#maincontent .mud-locks .mud-lock-option {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 10px;
  font-size: var(--fs-md);
}
#maincontent .mud-locks .mud-lock-option + .mud-lock-option {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--f50-border-subtle);
}
#maincontent .mud-lock-option .mud-note { margin: 2px 0 0; }
#maincontent .mud-lock-option > span, #maincontent .mud-lock-compat summary span {
  font-size: var(--fs-xs);
  color: var(--f50-text-2);
  font-weight: 400;
}
#maincontent .mud-lock-compat {
  margin-top: 14px;
  border-top: 1px solid var(--f50-border-subtle);
}
#maincontent .mud-lock-compat:has(> [hidden]) { display: none; }
#maincontent .mud-lock-compat summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 10px;
  min-height: 44px;
  cursor: pointer;
  color: var(--f50-link);
  font-size: var(--fs-sm);
  list-style: none;
}
#maincontent .mud-lock-compat summary::-webkit-details-marker { display: none; }
#maincontent .mud-lock-compat summary::after {
  content: "";
  width: 8px;
  height: 8px;
  margin-inline-end: 4px;
  border: solid currentColor;
  border-width: 0 1.8px 1.8px 0;
  transform: rotate(-45deg);
}
#maincontent .mud-lock-compat[open] summary::after { transform: translateY(-2px) rotate(45deg); }
#maincontent .mud-lock-compat:not([open]) { margin-bottom: -8px; }
@media (max-width: 480px) {
  #maincontent #mud-lock-modes.mud-lock-modes-seg {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    border-radius: var(--r-inner);
  }
  #maincontent .mud-lock-option > div { grid-column: 1 / -1; }
  #maincontent .mud-locks .mud-lock-option { grid-template-columns: 1fr auto; gap: 2px; }
  #maincontent .mud-lock-signal { justify-content: flex-start; }
}
#maincontent .mud-locks #mud-auto-mode.mud-auto-mode {
  margin-top: 0 !important;
  max-width: none !important;
  width: 100% !important;
  min-width: 0 !important;
  padding: var(--f50-panel-pad) !important;
  background: var(--f50-bg-subtle);
  border: 1px solid var(--f50-border-subtle);
  border-radius: var(--r-inner);
}
#maincontent .mud-locks #mud-auto-mode .mud-auto-mode-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px 10px;
  margin: 0 0 10px;
}
#maincontent .mud-locks #mud-auto-mode .mud-auto-mode-row label {
  flex: 1 1 220px;
  min-width: 0;
  gap: 6px;
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--f50-text-2);
}
#maincontent .mud-locks #mud-auto-mode .mud-auto-mode-row .f50-hsel,
#maincontent .mud-locks #mud-auto-mode .mud-auto-mode-row select {
  width: 100% !important;
  max-width: none !important;
  min-height: 36px;
}
#maincontent .mud-locks #mud-auto-mode .mud-auto-mode-row button {
  flex: 0 0 auto;
  min-height: 36px;
  padding: 6px 14px;
  white-space: nowrap;
}
#maincontent .mud-locks #mud-auto-mode > .mud-note {
  margin-top: 6px;
  line-height: 1.5;
}
#maincontent .mud-locks .mud-lock-pair {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
  gap: var(--f50-gap, 16px);
  align-items: stretch;
}
#maincontent .mud-locks #mud-roaming:not(:empty) {
  display: flex;
  margin: 0 !important;
  min-width: 0;
}
#maincontent .mud-locks #mud-roaming > .mud-sec,
#maincontent .mud-locks .mud-lock-voice-sec {
  width: 100%;
  display: flex;
  flex-direction: column;
  margin: 0 !important;
  min-width: 0;
}
#maincontent .mud-locks #mud-roaming > .mud-sec > .mud-note:last-child,
#maincontent .mud-locks .mud-lock-voice-sec > .mud-note:last-child {
  margin-top: auto !important;
  padding-top: 8px;
}
#maincontent .mud-locks .mud-lock-band-cols {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 14px;
  align-items: stretch;
}
#maincontent .mud-locks .mud-lock-band-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: var(--f50-panel-pad);
  border-radius: var(--r-inner);
  border: 1px solid var(--f50-border-subtle);
  background: var(--f50-bg-subtle);
}
#maincontent .mud-locks .mud-lock-band-col .mud-chiprow {
  margin-top: 2px;
}
#maincontent .mud-locks .mud-lock-band-col .mud-v {
  word-break: normal;
  overflow-wrap: anywhere;
}
#maincontent .mud-locks .mud-lock-band-foot {
  margin-top: auto;
  padding-top: 4px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
#maincontent .mud-locks .mud-lock-cell-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
#maincontent .mud-locks .mud-manual-cell {
  max-width: none;
  width: 100%;
  margin: 10px 0 12px;
  padding: 10px 14px;
  border-radius: var(--r-inner);
  border: 1px solid var(--f50-border-subtle);
  background: var(--f50-bg-subtle);
}
#maincontent .mud-locks .mud-manual-cell summary {
  padding: 4px 0;
}
#maincontent .mud-locks .mud-scroll {
  border-radius: var(--r-inner);
  border: 1px solid var(--f50-border-subtle);
  background: var(--f50-bg-subtle);
  padding: 0;
  overflow-x: auto;
}
#maincontent .mud-locks .mud-scroll .mud-table th {
  background: var(--f50-table-head);
  padding: 10px 12px;
  border-bottom: 1px solid var(--f50-border-subtle);
}
#maincontent .mud-locks .mud-scroll .mud-table td {
  padding: 10px 12px;
  border-bottom: 1px solid var(--f50-border-subtle);
}
#maincontent .mud-locks .mud-scroll .mud-table tbody tr:last-child td {
  border-bottom: 0;
}
#maincontent .mud-locks .mud-lock-reset-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
}
#maincontent .mud-locks .mud-lock-reset-copy {
  flex: 1 1 320px;
  min-width: 0;
}
#maincontent .mud-locks .mud-lock-reset-copy > .mud-note:first-child {
  margin-top: 0;
}
#maincontent .mud-locks .mud-lock-reset-btn {
  flex: 0 0 auto;
  white-space: nowrap;
}

/* @style end locks */
