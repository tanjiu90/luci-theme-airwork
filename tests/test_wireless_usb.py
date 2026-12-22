"""Run the wireless poll and USB hotplug paths with local LuCI and DOM doubles."""
from pathlib import Path
import subprocess


def test_wireless_usb() -> None:
    assets = Path(__file__).resolve().parents[1] / "htdocs/luci-static/airwork"
    css = (assets / "wireless.css").read_text(encoding="utf-8")
    assert ".aw-wifi-board.can-fold:not(.is-advanced) + table.table { display: none;" in css
    assert ".aw-wifi-board:not(.is-advanced) + table.table" not in css
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const script = require('node:fs').readFileSync(process.argv[1], 'utf8');
const settle = () => new Promise(resolve => setImmediate(resolve));
class Element {
  constructor() {
    this.children = [];
    this.className = '';
    this.classList = {
      contains: name => this.className.split(' ').includes(name),
      add: name => this.classList.toggle(name, true),
      toggle: (name, on = !this.classList.contains(name)) => {
        const classes = this.className.split(' ').filter(c => c && c !== name);
        if (on) classes.push(name);
        this.className = classes.join(' ');
      }
    };
  }
  append(...nodes) {
    for (const n of nodes) {
      n.remove = () => { this.children = this.children.filter(child => child !== n); };
      this.children.push(n);
    }
  }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  querySelector(s) { return this.children.find(c => '.' + c.className === s); }
  addEventListener(type, handler) { this[type] = handler; }
  setAttribute(k, v) { this[k] = v; }
  isEqualNode() { return false; }
}

const rows = new Map(), radios = [], wireless = {};
const table = {
  isConnected: true, querySelectorAll: () => Array.from(rows.values()),
  before(board) {
    this.previousElementSibling = board;
    board.remove = () => { this.previousElementSibling = null; };
    board.replaceWith = next => this.before(next);
  }
};
const current = () => table.previousElementSibling;
const view = {
  querySelector: () => null,
  querySelectorAll: s => s === '.aw-wifi-board' ? [current()].filter(Boolean)
    : Array.from(rows.values(), row => row.cell)
};
const doc = { body: { dataset: {page: 'admin-network-wireless'} }, documentElement: {lang: 'zh'},
  querySelector: () => view, createElement: () => new Element() };
let observe, edits = 0, writes = 0, pending, unavailable = false;
class Observer { constructor(fn) { observe = fn; } observe() {} }
const config = { trm_enabled: '1', trm_iface: 'wwan' };
const write = () => writes++;
const uci = {
  load: async () => { if (unavailable) throw Error('Travelmate missing'); },
  get: (pkg, id) => pkg === 'travelmate' ? config : wireless[id],
  add: write, set: write, save: write, changes: write
};
const L = {hasViewPermission: () => true, require: async name => ({
  uci, ui: {}, network: {getWifiDevices: async () => pending || radios},
  rpc: {declare: () => () => Promise.resolve({})}
})[name]};
function row(sid) {
  const status = new Element(), cell = new Element(), title = {textContent: 'Wi-Fi'};
  const edit = { click: () => edits++, classList: new Element().classList };
  const item = {dataset: {sid}, status, cell, edit, isConnected: true,
    closest: () => table, classList: new Element().classList,
    querySelector: s => s.endsWith('> div') ? status : s === '[data-name="_stat"]' ? cell
      : s.includes('cbi-button-action') ? edit : null};
  status.querySelector = s => s === 'big strong' ? title : null;
  status.closest = cell.closest = () => item;
  status.isConnected = true;
  rows.set(sid, item);
}
function addRadio(id, band, path, ap = true) {
  row(id);
  const props = {band, path}, nets = [];
  const radio = {getName: () => id, get: key => props[key], props,
    isUp: () => !!props.up, getWifiNetworks: async () => nets,
    ubus: (dev, kind, key) => kind === 'config' && key === 'path' ? props.runtime : props[key]};
  if (ap) {
    const sid = 'ap_' + id;
    row(sid);
    wireless[sid] = {mode: 'ap', ssid: sid};
    nets.push({getName: () => sid, isUp: () => false, ubus: () => null});
  }
  radios.push(radio);
  return radio;
}
const marker = id => rows.get(id).cell.querySelector('.aw-radio-source')?.textContent;
const headings = () => current().children.filter(c => c.className === 'aw-wifi-band')
  .map(c => c.querySelector('.aw-wifi-heading').children[0].textContent);
function poll(changed = false) {
  const el = { nodeType: 1, matches: s => changed ? s === 'tr[data-sid]' : s.includes('big'),
    querySelector: () => null };
  observe([{addedNodes: [el], removedNodes: []}]);
  return settle();
}
(async () => {
  addRadio('radio0', '2g', 'platform/soc/1.usb-controller/phy0');
  addRadio('radio1', '5g', 'pci/notusb2/pci0');
  new Function('window', 'L', 'document', 'MutationObserver', script)({L}, L, doc, Observer);
  await settle();
  assert.deepEqual(headings(), ['2.4 GHz', '5 GHz']);
  assert.equal(marker('radio0'), undefined);
  assert.equal(marker('radio1'), undefined);
  assert.ok(current().classList.contains('can-fold'));
  current().children.at(-1).click();
  assert.ok(current().classList.contains('is-advanced'));
  await poll();
  assert.ok(current().classList.contains('is-advanced'));
  current().children[0].querySelector('.aw-wifi-out').children[1].children[1].click();
  assert.equal(edits, 1, 'the native AP edit handler is reused');

  // A pending poll must never re-cover a freshly inserted, unconfigured row.
  let resolve;
  const before = radios.slice();
  pending = new Promise(done => { resolve = done; });
  await poll();
  pending = null;
  const usb = addRadio('radio2', undefined, 'platform/soc/usb1/1-1/1-1:1.0', false);
  const action = rows.get('radio2').edit;
  const added = poll(true);
  assert.ok(!current(), 'release old controls synchronously on hotplug');
  await added;
  resolve(before);
  await settle();
  assert.deepEqual(headings(), ['2.4 GHz', '5 GHz']);
  assert.equal(marker('radio2'), 'USB · radio2');
  assert.ok(!current().classList.contains('can-fold'));
  assert.ok(current().querySelector('.aw-wifi-native'));
  assert.equal(rows.get('radio2').edit, action);
  usb.props.band = '5g';
  await poll();
  assert.deepEqual(headings(), ['2.4 GHz', '5 GHz · radio1']);
  assert.equal(marker('radio1'), 'radio1');
  assert.equal(rows.get('radio2').cell.children.length, 1, 'no duplicate labels on poll');

  const extra = addRadio('radio3', '5g');
  Object.assign(extra.props, {runtime: 'usb2/2-3', up: true, frequency: 5220, channel: 44});
  await poll(true);
  assert.deepEqual(headings(), ['2.4 GHz', '5 GHz · radio1', '5 GHz · USB · radio3']);
  assert.equal(marker('radio3'), 'USB · radio3');
  assert.equal(rows.get('radio3').status.className, 'aw-radio', 'live radio status is enhanced');
  assert.ok(!current().classList.contains('can-fold'));
  delete extra.props.band;
  await poll();
  assert.equal(headings().length, 2, 'unknown band uses native controls even with an AP');
  delete extra.props.runtime;
  await poll();
  assert.equal(marker('radio3'), undefined);

  config.trm_enabled = '0';
  await poll();
  assert.ok(!current(), 'disabled Travelmate');
  config.trm_enabled = '1';
  await poll();
  assert.ok(current());
  unavailable = true;
  await poll();
  assert.ok(!current(), 'missing Travelmate');
  assert.equal(marker('radio2'), 'USB · radio2');
  unavailable = false;
  await poll();
  assert.ok(current());
  row('unknown');
  await poll();
  assert.ok(!current(), 'unmapped native row stays accessible');
  assert.equal(writes, 0);
})().catch(err => { console.error(err); process.exitCode = 1; });
""", str(assets / "wireless.js")], check=True, timeout=10)


if __name__ == "__main__":
    test_wireless_usb()
