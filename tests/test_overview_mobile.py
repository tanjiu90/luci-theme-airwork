"""Exercise LuCI route changes and hotspot navigation with synthetic status data."""
from pathlib import Path
import subprocess


def test_overview_mobile_routes() -> None:
    script = Path(__file__).resolve().parents[1] / "htdocs/luci-static/airwork/overview.js"
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const vm = require('node:vm');
const source = require('node:fs').readFileSync(process.argv[1], 'utf8');
const wifi = '/custom/wifi?lang=zh', network = '/custom/interfaces';
const ssid = '<office & guest>' + 'W'.repeat(16);
function element(tag) {
  return {
    tag, children: [],
    appendChild(child) { this.children.push(child); return child; },
    replaceChildren() { this.children = []; },
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; }
  };
}
function all(node) {
  return [node, ...node.children.flatMap(all)];
}
async function fixture(dataset, lang = 'zh-CN') {
  const root = Object.assign(element('div'), { hidden: true, isConnected: true, dataset });
  const document = {
    documentElement: { lang }, querySelector: () => null, getElementById: () => root,
    createElement: element, createElementNS: (_, name) => element(name)
  };
  const state = { device: 'sta0', clients: 0 };
  const AirworkHotspot = {choose: button => state.shared = button};
  const ap = {
    isUp: () => true, isDisabled: () => false, getActiveMode: () => 'Master',
    getAssocList: async () => { state.clients++; return [{mac:'A'}, {mac:'b'}]; }
  };
  const client = {...ap, getActiveMode: () => 'Client', getFrequency: () => 5.18,
    getIfname: () => 'sta0', getActiveSSID: () => ssid};
  const route = {isUp: () => true, getName: () => 'wan', getL3Device: () => ({getName: () => state.device})};
  const modules = {
    rpc: {declare: () => async () => ({})},
    network: {getWANNetworks: () => [route], getWAN6Networks: () => [], getWifiNetworks: () => [client, ap, ap]},
    poll: {add: callback => state.refresh = callback}
  };
  const requested = [];
  const L = {loaded: true, require: name => { requested.push(name); return modules[name]; }};
  vm.runInNewContext(source, {window: {L, AirworkHotspot}, L, document});
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(root.hidden, false);
  assert.deepEqual(requested, ['network','rpc','poll']);
  state.hops = all(root).filter(n => n.className === 'awo-hop');
  state.shares = all(root).filter(n => n.className === 'awo-share');
  return state;
}
(async () => {
  const both = await fixture({wifi, network});
  const [uplink,, clients] = both.hops;
  assert.equal(uplink.href, wifi);
  assert.equal(uplink.children[1].children[0].textContent, ssid);
  assert.equal(clients.href, wifi);
  assert.equal(clients.children[1].children[0].textContent, '2 台无线设备');
  assert.equal(both.shares.length, 1);
  assert.equal(both.shares[0].type, 'button');
  both.shares[0].onclick();
  assert.equal(both.shared, both.shares[0]);
  assert.equal(both.shares[0].children[1].textContent, '热点分享');
  both.device = 'eth0';
  await both.refresh();
  assert.equal(uplink.href, network);
  assert.equal(clients.href, wifi);
  const restricted = await fixture({network});
  assert.equal(restricted.hops[0].href, network);
  assert.equal(restricted.hops[2].href, undefined);
  assert.equal(restricted.clients, 0);
  assert.deepEqual(restricted.shares, []);
  const wirelessOnly = await fixture({wifi}, 'en');
  assert.equal(wirelessOnly.shares[0].children[1].textContent, 'Share Wi-Fi');
  wirelessOnly.device = 'eth0';
  await wirelessOnly.refresh();
  assert.equal(wirelessOnly.hops[0].href, undefined);
  wirelessOnly.device = 'sta0';
  await wirelessOnly.refresh();
  assert.equal(wirelessOnly.hops[0].href, wifi);
})().catch(err => {console.error(err); process.exitCode = 1;});
""", str(script)], check=True)
