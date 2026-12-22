"""Exercise the real LuCI status pill with an isolated, read-only interface dump."""
from pathlib import Path
import subprocess


def test_uplink_status() -> None:
    script = Path(__file__).resolve().parents[1] / "htdocs/luci-static/resources/menu-airwork.js"
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(process.argv[1], 'utf8');
const menu = new Function('baseclass', 'rpc', 'document', 'window', 'sessionStorage', src);
const offline = { interface: 'wan', up: false };
const uplink = { interface: 'wwan', up: true, 'ipv4-address': [{}] };
const route = [{ target: '::', mask: 0 }];

async function run(ifaces, cache = {}) {
    const pill = {}, text = {}, events = {};
    let calls = 0;
    const doc = { documentElement: {lang: 'zh'}, getElementById: id => id === 'aw-live-pill' ? pill : text };
    const win = { addEventListener: (k, fn) => events[k] = fn, setTimeout: fn => fn() };
    const store = { getItem: k => cache[k], setItem: (k, v) => cache[k] = v };
    const rpc = { declare: spec => () => {
        assert.equal(spec.object + '.' + spec.method, 'network.interface.dump');
        calls++;
        return Array.isArray(ifaces) ? {interface: ifaces} : ifaces;
    }};
    menu({extend: x => x}, rpc, doc, win, store).initTelemetryPill();
    await Promise.resolve();
    return {pill, text, calls, update: detail => events['aw:telemetry']({detail})};
}

(async () => {
    const cache = {'airwork.telemetry': JSON.stringify({at: Date.now(), snap: {ok: 1, hasWan: true, wanUp: false}})};
    const first = await run([offline, uplink], cache);
    assert.equal(first.calls, 1);
    assert.equal(first.text.textContent, '上游已连接 · IPv4');
    assert.equal(first.pill.className, 'aw-live-pill');
    const cached = await run([], cache);
    assert.equal(cached.calls, 0);
    assert.equal(cached.text.textContent, first.text.textContent);
    const v6 = {interface: 'other', up: true, route, 'ipv6-address': [{}]};
    assert.equal((await run([uplink, v6])).text.textContent, '上游已连接 · IPv6');
    const lan = {interface: 'lan', up: true, route: [{target: '::', mask: 64}]};
    assert.equal((await run([lan])).text.textContent, 'OpenWrt 在线');
    assert.equal((await run([lan, offline, {...v6, up: false}])).pill.className, 'aw-live-pill is-warn');
    first.update({ok: 1, hasWan: true, wanUp: true, hasV4: true});
    assert.equal(first.text.textContent, 'WAN 在线 · IPv4');
    first.update({label: '通知', state: 'info', ignored: 'not-for-storage'});
    assert.equal(first.text.textContent, '通知');
    assert.equal(first.pill.className, 'aw-live-pill is-info');
    assert(!JSON.stringify(cache).includes('not-for-storage'));
    let resolve;
    const pending = new Promise(done => { resolve = done; });
    const late = await run(pending);
    late.update({label: '通知', state: 'info'});
    resolve({interface: [offline]});
    await pending;
    assert.equal(late.text.textContent, '通知');
})().catch(err => { console.error(err); process.exitCode = 1; });
""", str(script)], check=True, timeout=10)
