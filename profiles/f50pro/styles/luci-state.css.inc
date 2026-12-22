/* @style begin standalone-dropdown */
/* Standalone fields use the same measure as LuCI text inputs and selects.
   Compound controls, table cells and list editors size their own children. */
.cbi-value-field:not(td, .td, .control-group):not(:has(> :is(button, .btn, .cbi-button))) {
  & > .cbi-dropdown:not(.btn, .cbi-button),
  & > div:not(.control-group, .cbi-dynlist) > .cbi-dropdown:only-child:not(.btn, .cbi-button) {
    width: min(300px, 100%);
    min-width: 0;
    & > .open { margin-inline-start: auto; }
    /* LuCI puts the multi-select placeholder in .more when the list is empty. */
    &[multiple][empty] > .more {
      display: block;
      min-width: 0;
      padding-inline-start: 11px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    & > ul.dropdown > li { overflow-wrap: anywhere; }
  }
}
/* @style end standalone-dropdown */

/* @style begin list-width */
  min-width: min(210px, 100%);
/* @style end list-width */

/* @style begin list-controls */
/* Plain text lists share a single frame and a trailing action column.
   LuCI hit-tests ::after's width for removal. Keep choice popups separate. */
:is(#maincontent, #modal_overlay, dialog) .cbi-dynlist:has(> .add-item > input.cbi-input-text) {
  --list-action: 36px;
  gap: 0;
  border: 1px solid var(--f50-border);
  border-radius: var(--r-control);
  background: var(--f50-bg-soft);
  & > .item {
    min-height: var(--list-action);
    padding: 6px calc(var(--list-action) + 6px) 6px 11px;
    border: 0;
    border-bottom: 1px solid var(--f50-border);
    border-radius: 0;
    background: transparent;
    &:first-child { border-radius: var(--r-control) var(--r-control) 0 0; }
    &::after {
      width: var(--list-action);
      border: 0;
      color: var(--f50-text-2);
    }
    &:hover::after, &:focus-visible::after { color: var(--f50-danger); }
    &.drag-over { box-shadow: inset 0 2px var(--f50-accent-strong); }
  }
  & > .add-item {
    width: 100%;
    gap: 0;
    border-radius: 0 0 var(--r-control) var(--r-control);
    &:only-child { border-radius: var(--r-control); }
    &:focus-within { box-shadow: inset 0 0 0 2px var(--f50-focus); }
    & > input.cbi-input-text {
      flex: 1 1 0;
      min-width: 0;
      min-height: var(--list-action);
      padding-inline: 11px 4px;
      border: 0;
      background: transparent;
      box-shadow: none;
      font-size: var(--fs-sm);
    }
    & > .cbi-button-add {
      flex: 0 0 var(--list-action);
      min-width: 0;
      min-height: var(--list-action);
      padding: 0;
      border: 0;
      background: transparent;
      color: var(--f50-accent-strong);
      font-size: 1.125rem;
      &:hover { background: var(--f50-accent-soft); }
      &:focus-visible { outline: 2px solid var(--f50-focus); outline-offset: -3px; }
    }
  }
  &:has(> .add-item > .cbi-input-invalid) { border-color: var(--f50-danger); }
  &[disabled] > .item::after, &[disabled] > .add-item { display: none; }
  @media (pointer: coarse) { --list-action: 44px; }
}

/* @style end list-controls */
