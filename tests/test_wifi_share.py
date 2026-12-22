"""Exercise wireless sharing offline, stopping at the QR encoder boundary."""
from pathlib import Path
import subprocess
import sys


def test_wifi_share() -> None:
    script = Path(__file__).resolve().parents[1] / "htdocs/luci-static/airwork/wireless.js"
    sys.path.insert(0, str(script.parents[3]))
    from profiles.f50pro import collect, STATIC
    _, files = collect(script.parents[3])
    f50 = files[STATIC + "/f50-ui.js"].decode().split("})(window);")[-1]
    assert "mountHotspotShare" in f50 and b"window.F50QR" in files[STATIC + "/qr-encoder.js"]
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(require('node:path').join(require('node:path').dirname(process.argv[1]), 'hotspot.js'), 'utf8') +
  '\n' + require('node:fs').readFileSync(process.argv[1], 'utf8');
const f50 = require('node:fs').readFileSync(0, 'utf8');
const origin = 'https://airwork.invalid';
const bssid = '02:00:00:00:00:01';
const base = {'.type': 'wifi-iface', mode: 'ap', device: 'radio0', ssid: 'Test AP',
  encryption: 'psk2', key: 'fixture-only'};
const psk = {enabled: true, authentication: ['psk']};
class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.isConnected = true;
    this.attrs = {};
    this.classList = {add() {}, toggle() {}, contains: cls => !!this.className?.split(' ').includes(cls)};
  }
  append(...nodes) { this.children.push(...nodes); }
  prepend(...nodes) { this.children.unshift(...nodes); }
  insertBefore(node, ref) { this.children.splice(ref ? this.children.indexOf(ref) : 0, 0, node); }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  focus() {}
  scrollIntoView() {}
  hasAttribute(k) { return k in this.attrs; }
  removeAttribute(k) { delete this.attrs[k]; }
  addEventListener(k, fn) { this[k] = fn; }
  querySelector(selector) {
    for (const child of this.children) {
      if (child.className?.split(' ').includes(selector.slice(1))) return child;
      const found = child.querySelector(selector);
      if (found) return found;
    }
  }
}

async function fixture(options = {}) {
  const cfg = {...base, ...options.cfg};
  const state = {write: true, ...options, payloads: [], scripts: [], reads: [], notices: [], listeners: {}};
  const table = {isConnected: true, before(board) { state.board = board; }};
  const rows = [cfg.device, 'ap_test'].map(sid => {
    const cell = new Element('td');
    const row = {isConnected: true, dataset: {sid}, cell, closest: () => table,
      querySelector: s => s === '[data-name="_stat"]' ? cell : s.includes('cbi-button-action') ? {} : null};
    cell.closest = () => row;
    return row;
  });
  table.querySelectorAll = () => rows;
  const view = {
    querySelector: s => s === '#aw-hotspots' ? state.chooser : null,
    prepend: section => { state.chooser = section; },
    querySelectorAll(s) {
      if (s === '.aw-wifi-board') return state.board ? [state.board] : [];
      if (s === 'tr[data-sid] .aw-wifi-share')
        return rows.map(r => r.cell.querySelector('.aw-wifi-share')).filter(Boolean);
      return rows.map(r => r.cell);
    }
  };
  const events = {
    addEventListener: (k, fn) => { state.listeners[k] = fn; },
    removeEventListener: k => { delete state.listeners[k]; }
  };
  const document = {...events, body: {dataset: {page: 'admin-network-wireless'}}, documentElement: {lang: 'en'},
    querySelector: () => view, createElement: tag => new Element(tag), createElementNS: (_, tag) => new Element(tag),
    currentScript: {src: origin + '/assets/wireless.js?v=test'},
    head: {append(tag) { state.scripts.push(tag.src); tag.onload(); }}};
  const net = {getName: () => 'ap_test', getIfname: () => 'test-iface', getMode: () => cfg.mode,
    get: k => cfg[k], getSSID: () => cfg.ssid, isUp: () => !state.down, getActiveBSSID: () => bssid,
    ubus: (_, kind, key) => key === 'bssid' ? bssid : null};
  const radio = {getName: () => cfg.device, getWifiNetworks: async () => state.multiple
    ? [net, {...net, getIfname: () => 'second'}, {...net, getMode: () => 'sta'}] : [net], isUp: () => true,
    get: k => ({band: '5g', disabled: state.radioDisabled})[k], ubus: () => null};
  const uci = {
    load: async pkg => { if (!state.travelmate && pkg !== 'wireless') throw Error('no Travelmate'); },
    get: (pkg, sid) => pkg === 'travelmate' ? {trm_enabled: '1', trm_iface: 'uplink'}
      : sid === 'ap_test' ? cfg : undefined,
    changes: async () => state.pending || {}
  };
  const rpc = {declare: spec => async (...args) => {
    state.reads.push([spec.object, spec.method, ...args]);
    if (spec.object === 'session') {
      assert.deepEqual(args, ['uci','wireless','write']);
      return state.write && !options.denyWifi;
    }
    if (spec.object === 'uci') return {...cfg, ...state.live};
    const runtime = {mode: 'Master', bssid, ssid: cfg.ssid, encryption: psk, ...state.runtime};
    if (spec.object === 'iwinfo' && state.noDirectInfo) throw Error('Permission denied');
    if (spec.object === 'luci-rpc') {
      assert.equal(spec.method, 'getWirelessDevices');
      const ap = {section:'ap_test', ifname:'test-iface', iwinfo:runtime, ...state.iface};
      return {[cfg.device]:{interfaces:state.duplicate ? [ap,ap] : [ap]}};
    }
    return runtime;
  }};
  const L = {hasViewPermission: () => state.write, require: async id =>
    ({uci, rpc, ui: {}, network: {getWifiDevices: async () => [radio]}})[id]};
  const window = {...events, L, location: {hash: options.hash},
    AirworkQR(text, canvas) { state.payloads.push(text); state.canvas = canvas; canvas.width = 200; },
    AirworkUI: {
      toast: text => state.notices.push(text),
      openModal(modal) { state.modal = modal; return {close: modal.onClose || (() => {})}; }
    }};
  class Observer { observe() {} }
  if (options.modem) {
    window.F50QR = window.AirworkQR;
    window.F50UI = window.AirworkUI;
    new Function('window', 'document', 'L', 'location', f50)(window, document, L, {origin});
    const group = new Element('div');
    const link = new Element('a');
    group.append(link);
    window.F50UI.mountHotspotShare(group, link);
    window.F50UI.mountHotspotShare(group, link);
    assert.equal(group.children.length, state.write ? 2 : 1);
    state.native = group.querySelector('.f50-share-ap');
    return state;
  }
  new Function('window', 'document', 'L', 'location', 'MutationObserver', src)(
    window, document, L, {origin}, Observer);
  await new Promise(resolve => setImmediate(resolve));
  state.native = rows[1].cell.querySelector('.aw-wifi-share');
  return state;
}

(async () => {
  // Only load the local encoder on demand. The same action works without Travelmate.
  const modem = await fixture({modem: true});
  assert.equal(modem.native.textContent, '二维码分享');
  assert.deepEqual(modem.scripts, []);
  await modem.native.click();
  assert.deepEqual(modem.payloads, ['WIFI:T:WPA;S:Test AP;P:fixture-only;;']);
  modem.listeners.pagehide();
  assert.equal(modem.canvas.width, 0);
  assert.ok(!(await fixture({modem: true, write: false})).native);
  for (const opts of [{cfg:{mode:'sta'}}, {down:true}, {pending:{wireless:[1]}}, {runtime:{ssid:'changed'}}, {denyWifi:true}]) {
    const blocked = await fixture({modem: true, ...opts});
    await blocked.native.click();
    assert.deepEqual(blocked.payloads, []);
    assert.equal(blocked.notices.length, 1);
  }
  const multi = await fixture({modem: true, multiple:true});
  // Some devices only expose live AP details through LuCI's wireless list.
  for (const modem of [false, true]) {
    const fallback = await fixture({modem, noDirectInfo:true});
    await fallback.native.click();
    assert.equal(fallback.payloads.length, 1);
    for (const opts of [{iface:{ifname:'other'}}, {iface:{section:'other'}}, {duplicate:true},
                        {runtime:{bssid:'02:00:00:00:00:02'}}, {pending:{wireless:[1]}}]) {
      const mismatch = await fixture({modem, noDirectInfo:true, ...opts});
      await mismatch.native.click();
      assert.deepEqual(mismatch.payloads, []);
    }
  }
  await multi.native.click();
  assert.equal(multi.modal.body.children.length, 2);
  assert.deepEqual(multi.payloads, []);
  multi.modal.body.children[0].click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(multi.payloads.length, 1);
  const normal = await fixture();
  assert.ok(normal.native && !normal.board);
  assert.deepEqual(normal.scripts, []);
  assert.deepEqual(normal.reads, []);
  await normal.native.click();
  assert.deepEqual(normal.scripts, [origin + '/assets/qr-encoder.js?v=test']);
  assert.deepEqual(normal.reads, [['uci', 'get', 'wireless', 'ap_test'], ['iwinfo', 'info', 'test-iface']]);
  assert.deepEqual(normal.payloads, ['WIFI:T:WPA;S:Test AP;P:fixture-only;;']);
  assert.ok(!JSON.stringify(normal.modal.body).includes(base.key));
  normal.listeners.pagehide();
  assert.equal(normal.canvas.width, 0);
  assert.deepEqual(Object.keys(normal.listeners), ['hashchange']);
  assert.equal(normal.chooser, undefined);

  // The overview shortcut must not read or encode a credential on navigation.
  const shortcut = await fixture({hash: '#aw-hotspots'});
  assert.equal(shortcut.chooser.id, 'aw-hotspots');
  assert.deepEqual(shortcut.scripts, []);
  assert.deepEqual(shortcut.reads, []);
  assert.ok(!JSON.stringify(shortcut.chooser).includes(base.key));
  shortcut.chooser.querySelector('.aw-wifi-action').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(shortcut.payloads, normal.payloads);
  const blocked = await fixture({hash: '#aw-hotspots', write: false});
  assert.ok(!blocked.chooser.querySelector('.aw-wifi-action'));
  assert.deepEqual(blocked.reads, []);

  const special = await fixture({travelmate: true, cfg: {ssid: '示例;A,B:C"D\\E',
    key: 'test\\pass;X,Y:Z"', hidden: '1', encryption: 'psk2+ccmp'}});
  assert.ok(!special.board.querySelector('.aw-wifi-in').querySelector('.aw-wifi-share'));
  await special.board.querySelector('.aw-wifi-out').querySelector('.aw-wifi-share').click();
  assert.deepEqual(special.payloads, ['WIFI:T:WPA;S:示例\\;A\\,B\\:C\\"D\\\\E;P:test\\\\pass\\;X\\,Y\\:Z\\";H:true;;']);
  const open = await fixture({cfg: {encryption: 'none'}, runtime: {encryption: {enabled: false}}});
  await open.native.click();
  assert.deepEqual(open.payloads, ['WIFI:T:nopass;S:Test AP;;']);
  const sae = await fixture({cfg: {encryption: 'sae'},
    runtime: {encryption: {enabled: true, authentication: ['sae']}}});
  await sae.native.click();
  assert.deepEqual(sae.payloads, ['WIFI:T:SAE;S:Test AP;P:fixture-only;;']);

  for (const options of [
    {write: false}, {down: true}, {radioDisabled: '1'}, {cfg: {disabled: '1'}},
    {cfg: {mode: 'sta'}}, {cfg: {mode: 'mesh'}}, {cfg: {ssid: ''}},
    {cfg: {encryption: 'wpa2'}}, {cfg: {encryption: 'owe'}}, {cfg: {encryption: 'wep'}}
  ]) {
    const denied = await fixture({...options, travelmate: true});
    assert.ok(!denied.native && !denied.board?.querySelector('.aw-wifi-share'), JSON.stringify(options));
    assert.deepEqual(denied.reads, []);
  }
  for (const options of [
    {pending: {wireless: [['set', 'ap_test', 'ssid', 'changed']]}},
    {live: {key: 'other-fixture'}}, {live: {mode: 'sta'}}, {live: {device: 'radio1'}},
    {live: {disabled: '1'}}, {live: {hidden: '1'}}, {live: {'.type': 'wifi-device'}},
    {runtime: {bssid: '02:00:00:00:00:02'}}, {runtime: {ssid: 'different'}},
    {runtime: {mode: 'Client'}}, {runtime: {encryption: {enabled: false}}},
    {cfg: {key: '********'}}, {cfg: {key: undefined}}, {cfg: {key: 'abc\ndef'}}, {cfg: {ssid: 'a\0b'}}
  ]) {
    const denied = await fixture(options);
    await denied.native.click();
    assert.deepEqual(denied.payloads, [], JSON.stringify(options));
    assert.ok(!denied.modal && denied.notices.length === 1);
    assert.ok(!denied.native.hasAttribute('aria-busy'));
  }
  const revoked = await fixture();
  revoked.write = false;
  await revoked.native.click();
  assert.deepEqual(revoked.reads, []);
  assert.deepEqual(revoked.payloads, []);
  const lostAccess = await fixture();
  const reading = lostAccess.native.click();
  lostAccess.write = false;
  await reading;
  assert.deepEqual(lostAccess.payloads, []);
  assert.ok(!lostAccess.modal && !lostAccess.native.hasAttribute('aria-busy'));
  const detached = await fixture();
  const pending = detached.native.click();
  detached.native.isConnected = false;
  await pending;
  assert.deepEqual(detached.payloads, []);
  assert.ok(!detached.modal && !detached.native.hasAttribute('aria-busy'));
})().catch(err => { console.error(err); process.exitCode = 1; });
""", str(script)], input=f50.encode(), check=True, timeout=10)


if __name__ == "__main__":
    test_wifi_share()
