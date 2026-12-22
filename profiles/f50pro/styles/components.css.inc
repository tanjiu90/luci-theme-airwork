/* @style begin component-info */
/* ==========================================================================
 * F50 Pro Unified Component Library — XiaoPangXie v3 Edition (v2.1.0)
 * - Ordered Concentric Geometry (Display 44/32/16px, Work 24/10/6px)
 * - Dynamic rem typography + WCAG 1.4.11 >=3:1 input borders
 * - Universal :active press states, Forced-Colors focus outlines, >=44px mobile touch
 * - Pure solid surfaces, ZERO decorative gradients, ZERO card backdrop-filter
 * - Progressive superellipse whitelist via @supports (corner-shape: superellipse(1.5))
 * ========================================================================== */
/* @style end component-info */

/* @style begin hero-layout */
.f50-dash-hero .f50-card, .f50-dash-bento > .mud-card { min-width: 0; }
.f50-quick-card { container: preset / inline-size; }
@container preset (max-width: 24rem) {
  .f50-dash-hero .f50-quick-sims { grid-template-columns: minmax(0, 1fr); }
}
.f50-sample-note {
  text-align: right;
  font-size: var(--fs-2xs);
  color: var(--f50-text-2);
  margin: 0 0 10px;
}
.f50-link-details > summary {
  cursor: pointer;
  color: var(--f50-accent-strong);
  font-size: var(--fs-sm);
  padding-block: 12px;
  min-height: 44px;
}
.f50-link-details { margin-top: 8px; border-top: 1px solid var(--f50-border-subtle); }
/* Size the dashboard against the space left by the sidebar. */
.f50-hero-split {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--sp-4, 16px);
  align-items: stretch;
}
.f50-hero-left-col {
  display: flex;
  flex-direction: column;
  gap: var(--sp-4, 16px);
  min-width: 0;
}
.f50-sim-matrix-wrap .f50-ch-stack,
.f50-sim-matrix-wrap .f50-ch-group,
.f50-sim-matrix-wrap .f50-ch-pair {
  flex: 1 1 auto;
}
@container hero (min-width: 60rem) {
  .f50-hero-split {
    grid-template-columns: minmax(0, 42fr) minmax(0, 58fr);
  }
  .f50-hero-left-col > .f50-hero-uplink {
    flex: 1 1 auto;
    justify-content: space-between;
  }

  /* Keep the SIM disclosure in place. Its compact view frees a full row for the controls. */
  .f50-hero-split:has(> .f50-sim-matrix-wrap.is-collapsed) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .f50-hero-split:has(> .f50-sim-matrix-wrap.is-collapsed) .f50-hero-left-col {
    display: contents;
  }
  .f50-hero-split:has(> .f50-sim-matrix-wrap[hidden]) {
    grid-template-columns: minmax(0, 1fr);
  }
  .f50-hero-split:has(> .f50-sim-matrix-wrap:is(.is-collapsed, [hidden])) .f50-quick-card {
    grid-column: 1 / -1;
    grid-row: 2;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
    align-items: start;
    gap: 20px;
  }
}
@container preset (min-width: 56rem) {
  .f50-quick-row-head { min-height: 30px; }
  .f50-quick-card .f50-quick-sims { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
/* @style end hero-layout */

/* @style omit quick-card-frame */

/* @style begin switch */
/* Shared geometry for switch buttons, tracks with a child thumb, and checkboxes.
   Keep the interactive element independent of the visible track. */
#maincontent :is(.f50v-switch, .sim-switch, .mud-voice-switch) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--f50-switch-width);
  flex: 0 0 var(--f50-switch-width);
  min-height: 36px;
  padding: 0;
}
.f50-switch {
  display: inline-flex;
  border: 0;
  cursor: pointer;
}
.f50-switch,
#maincontent :is(.f50v-switch-track, .sim-switch-track, .mud-voice-track, .fwd-switch, .mud-dev-switch) {
  box-sizing: border-box;
  position: relative;
  width: var(--f50-switch-width);
  height: var(--f50-switch-height);
  flex: 0 0 var(--f50-switch-width);
  padding: 0;
  border-radius: var(--r-pill);
  background-color: var(--f50-switch-off);
  transition: background-color 180ms var(--ease-std);
}
.f50-switch:is([aria-checked="true"], .is-on),
#maincontent .on > :is(.f50v-switch-track, .sim-switch-track, .mud-voice-track),
#maincontent .mud-dev-switch:checked {
  background-color: var(--f50-switch-on);
}
.f50-switch::after,
#maincontent :is(.f50v-switch-knob, .sim-switch-knob),
#maincontent :is(.mud-dev-switch, .mud-voice-track, .fwd-switch)::after {
  content: "";
  position: absolute;
  left: var(--f50-switch-inset);
  top: var(--f50-switch-inset);
  width: var(--f50-switch-thumb);
  height: calc(var(--f50-switch-height) - 2 * var(--f50-switch-inset));
  border-radius: var(--r-pill);
  background: var(--f50-switch-knob);
  box-shadow: var(--f50-switch-shadow);
  pointer-events: none;
  transform: translateX(0);
  transition: transform 220ms cubic-bezier(.22, .77, .25, 1);
}
.f50-switch:is([aria-checked="true"], .is-on)::after,
#maincontent .on :is(.f50v-switch-knob, .sim-switch-knob),
#maincontent .mud-voice-switch.on .mud-voice-track::after,
#maincontent :is(.mud-dev-switch, .fwd-switch):checked::after {
  transform: translateX(var(--f50-switch-travel));
}
.f50-switch:disabled { opacity: 0.48; cursor: not-allowed; }
.f50-switch:focus-visible,
#maincontent :is(.f50v-switch, .sim-switch, .mud-voice-switch, .mud-dev-switch, .fwd-switch):focus-visible {
  outline: 2px solid transparent;
  outline-offset: 2px;
  box-shadow: var(--f50-focus-ring);
}
@media (max-width: 767px), (any-pointer: coarse) {
  #maincontent :is(.f50v-switch, .sim-switch, .mud-voice-switch) { min-height: 44px; }
  .f50-switch::before,
  #maincontent :is(.mud-dev-switch, .fwd-switch)::before {
    content: "";
    position: absolute;
    inset: calc((var(--f50-switch-height) - 44px) / 2) 0;
  }
}
@media (prefers-contrast: more), (forced-colors: active) {
  .f50-switch::after,
  #maincontent :is(.f50v-switch-knob, .sim-switch-knob),
  #maincontent :is(.mud-dev-switch, .mud-voice-track, .fwd-switch)::after {
    outline: 1px solid var(--f50-switch-edge);
    outline-offset: -1px;
    box-shadow: none;
  }
}
@media (forced-colors: active) {
  #maincontent :is(.sim-switch-track, .f50v-switch-track, .mud-voice-track, .mud-dev-switch) {
    outline: 1px solid ButtonText;
  }
  #maincontent :is(.f50v-switch-knob, .sim-switch-knob),
  #maincontent :is(.mud-dev-switch, .mud-voice-track)::after { background: ButtonText; }
}
/* @style end switch */

/* @style omit touch-switch */

/* @style begin disclosures */

/* Secondary settings use a single, keyboard-operable disclosure per region.
 * Hiding a region must not change LuCI's own disabled, hidden or selected state. */
#maincontent .f50-region-hidden { display: none !important; }
#maincontent button.f50-disclosure {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;
  flex-wrap: wrap;
  gap: 4px 10px;
  min-width: 0;
  width: 100%;
  min-height: 44px;
  height: auto;
  margin: 0;
  padding: 4px 0;
  border: 0;
  border-radius: var(--r-sm, 8px);
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: 1.4;
  letter-spacing: inherit;
  text-align: start;
  white-space: normal;
  overflow-wrap: anywhere;
  box-shadow: none;
  cursor: pointer;
}
#maincontent button.f50-disclosure::after {
  content: "";
  flex: 0 0 auto;
  width: 8px;
  height: 8px;
  margin: 0 5px 0 1px;
  border: solid var(--f50-text-2);
  border-width: 0 1.8px 1.8px 0;
  transform: rotate(-45deg);
}
#maincontent button.f50-disclosure[aria-expanded="true"]::after { transform: translateY(-2px) rotate(45deg); }
#maincontent button.f50-disclosure-inline {
  color: var(--f50-link);
  font-size: var(--fs-sm);
  font-weight: 500;
}
#maincontent button.f50-disclosure:hover { color: var(--f50-link); }
#maincontent button.f50-disclosure:focus-visible { outline: 2px solid var(--f50-link); outline-offset: 2px; }
#maincontent .f50-disclosure-summary { color: var(--f50-text-2); font-size: var(--fs-xs); font-weight: 400; }
#maincontent .f50-disclosure[aria-expanded="true"] .f50-disclosure-summary { display: none; }
#maincontent .f50-card-folded:not([hidden]) {
  min-height: 0;
  padding-block: 8px !important;
}
#maincontent .f50-card-folded > :first-child,
#maincontent .f50-card-folded > :first-child h3 {
  margin-block: 0 !important;
  padding-block: 0 !important;
  border-bottom: 0;
  align-items: center;
}
#maincontent .f50-card-folded > :is(.f50v-head, .f50k-head, .f50r-head, .vr-head, .f50u-head) > div:first-child {
  min-width: 0;
  flex: 1 1 auto;
}
#maincontent .f50v-stat:has(.f50-disclosure) > .f50v-head { margin-bottom: 0; }
#maincontent .f50v-stat:has(.f50-disclosure) > .f50v-actions { margin-top: 8px; }
#maincontent .f50v-grid2:has(.f50-disclosure) { align-items: start; }
#maincontent .f50v-grid2:has([aria-expanded="true"].f50-disclosure):has([aria-expanded="false"].f50-disclosure) {
  grid-template-columns: minmax(0, 1fr);
}
#maincontent .f50v-grid2:has(.f50-disclosure) .f50v-kv-line { overflow-wrap: anywhere; }
#maincontent .f50v-card > .f50-disclosure-inline {
  border-top: 1px solid var(--f50-border-subtle);
  border-radius: 0;
  margin-top: 12px;
}
#maincontent .f50v-head #f50v-goto-sms {
  color: var(--f50-link);
  background: transparent;
  border: none;
  padding-inline: 6px;
  min-height: 44px;
  font-size: var(--fs-sm);
}
#maincontent .f50v-head #f50v-goto-sms:hover { background: var(--f50-bg-soft); }
#maincontent .mud-sim-page > .sim-pair-card.f50-card-folded,
#maincontent .mud-sim-page > .sim-pair-card.f50-card-folded + .sim-radio-card,
#maincontent .mud-tr-grid:has(> .f50-card-folded) > .mud-card { grid-column: 1 / -1; }
@media (min-width: 1024px) {
  #maincontent .mud-fwd .fwd-grid:has(.f50-card-folded:last-child) {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
  }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) > .fwd-card {
    display: flex;
    align-items: center;
    gap: 14px;
    padding-block: 8px !important;
  }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) .fwd-card-head { padding-bottom: 0; }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) .fwd-group {
    flex: 1;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 270px), 1fr));
    column-gap: 18px;
    align-items: center;
  }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) .fwd-row::before { display: none; }
  #maincontent .mud-fwd .fwd-side:has(.f50-card-folded:last-child) .fwd-row:has(details[open]) { grid-column: 1 / -1; }
}
#maincontent .mud-fwd .fwd-side > .fwd-card.f50-card-folded:last-child { flex: none; }
#maincontent .mud-fwd .fwd-side .fwd-card:not(.f50-card-folded) h3 .f50-disclosure {
  margin-block: -9px;
}
#maincontent .mud-fwd .fwd-sec-head-row { flex-wrap: wrap; }
#maincontent .mud-fwd .fwd-hist-cnt { flex-shrink: 0; }
@media (prefers-reduced-motion: no-preference) {
  #maincontent button.f50-disclosure::after { transition: transform 150ms ease; }
}
/* @style end disclosures */
