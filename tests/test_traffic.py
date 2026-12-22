"""Check the counters used by the overview without connecting to a device."""
from pathlib import Path
import subprocess


def test_traffic_series() -> None:
    script = Path(__file__).resolve().parents[1] / "htdocs/luci-static/airwork/overview.js"
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const source = require('node:fs').readFileSync(process.argv[1], 'utf8');
const start = source.indexOf('function plot(');
const end = source.indexOf('async function refresh', start);
const rate = [{}, {}], caption = {};
const node = () => ({setAttribute() {}, appendChild() {}});
const plot = new Function('rate', 'graph', 'caption', 'document', 't',
    source.slice(start, end) + 'return plot;'
)(rate, {replaceChildren() {}, appendChild() {}}, caption, {createElementNS: node}, (_, en) => en);
const data = (time, bytes) => [time, bytes, 0, bytes/2];
plot([data(1, 0), data(50, 0), data(51, 125000)], 'uplink', 'Wi-Fi');
assert.equal(rate[0].textContent, '1.00');
assert.equal(rate[1].textContent, '0.50');
assert.equal(caption.textContent, 'Wi-Fi · Last 1 s');
for (const row of [data(52, 0), data(51, 140000), data(450, 150000), null]) {
    plot([data(51, 125000), row], 'uplink');
    assert.equal(rate[0].textContent, '—');
    assert.equal(rate[1].textContent, '—');
}
plot(Array.from({length: 60}, (_, i) => data(i*2, i*1000)), 'uplink');
assert.equal(caption.textContent, 'uplink · Last 60 s');
plot([], null);
assert.equal(caption.textContent, 'No uplink');
""", str(script)], check=True)
