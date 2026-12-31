"""Exercise the assembled F50 menu without a LuCI server or a modem."""
from pathlib import Path
import re
import subprocess

from profiles.f50pro import menu, styles


def check_menu(test):
    source = Path(__file__).resolve().parents[1] / "htdocs/luci-static/resources/menu-airwork.js"
    script = menu.render(source.read_text(encoding="utf-8"))
    subprocess.run(["node", "-e", test], input=script, encoding="utf-8", timeout=10, check=True)


def test_home_shortcuts_follow_view_and_permissions():
    check_menu(r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(0, 'utf8');
class Element {
  constructor() { this.children = []; this.attrs = {}; }
  append(...els) { this.children.push(...els); }
  appendChild(el) { this.insertBefore(el); }
  prepend(el) { this.insertBefore(el, this.children[0]); }
  insertBefore(el, next) {
    this.children.splice(next ? this.children.indexOf(next) : this.children.length, 0, el);
    el.isConnected = true;
    el.parentElement = this;
  }
  remove() {
    this.parentElement.children.splice(this.parentElement.children.indexOf(this), 1);
    this.isConnected = false;
    this.parentElement = null;
  }
  get childElementCount() { return this.children.length; }
  setAttribute(k, v) { this.attrs[k] = v; }
  getAttribute(k) { return this.attrs[k]; }
  addEventListener(kind, fn) { this[kind] = fn; }
}
let observe, resize, ready = false, folded = true, toggles = 0, focused = false, scrolled = false;
const media = {matches: true,
  addEventListener(kind, fn) { assert.equal(kind, 'change'); resize = fn; },
  removeEventListener(kind, fn) { assert.equal(fn, resize); resize = null; }};
class Observer {
  constructor(fn) { this.fn = fn; }
  observe() { observe = this.fn; }
  disconnect() { observe = null; }
}
const toggle = {isConnected: true, click() { toggles++; folded = !folded; }, focus() { focused = true; }};
const clients = {querySelector: () => toggle, classList: {contains: name => name === 'is-collapsed' && folded},
  scrollIntoView() { scrolled = true; }};
const hero = new Element(), foot = new Element();
hero.appendChild(foot);
hero.querySelector = s => s === '.f50-hero-foot' ? foot : null;
const root = {querySelector: s => ready ? (s === '.f50-hero-uplink' ? hero : clients) : null};
const doc = {body: {getAttribute: () => 'admin-home'}, createElement: () => new Element(),
  getElementById: id => id === 'maincontent' ? root : null};
const api = new Function('baseclass', 'rpc', 'document', 'window', 'MutationObserver', src)(
  {extend: api => api}, {declare: () => () => {}}, doc, {matchMedia: () => media}, Observer);
const modules = rels => [{items: rels.map(rel => ({rel, href: '/custom/' + rel}))}];
const bar = () => hero.children.find(el => el.className === 'f50-home-shortcuts');
api.syncHomeShortcuts(modules(['home', 'modem/sim', 'modem/traffic', 'network/wifi-repeater']));
assert.ok(!bar());
ready = true;
observe();
observe();
assert.equal(hero.children.length, 2);
assert.deepEqual(bar().children.map(el => el.href), [
  '/custom/modem/sim', '/custom/modem/traffic', undefined, '/custom/network/wifi-repeater#f50-hotspot'
]);
assert.deepEqual(bar().children.map(el => el.children.at(-1)), ['切换 SIM', '流量用量', '已连设备', '热点设置']);
bar().children[2].click();
bar().children[2].click();
assert.ok(!folded && focused && scrolled);
assert.equal(toggles, 1);
foot.children[0].click();
assert.equal(foot.children[0].attrs['aria-expanded'], 'true');
api.syncHomeShortcuts(modules(['home', 'modem/traffic']));
assert.deepEqual(bar().children.map(el => el.href), ['/custom/modem/traffic', undefined]);
media.matches = false;
resize();
assert.ok(!bar() && !observe && !foot.childElementCount);
media.matches = true;
resize();
assert.equal(bar().childElementCount, 2);
api.syncHomeShortcuts(null);
assert.ok(!bar() && !resize && !observe && !foot.childElementCount);
""")


def test_home_qr_on_desktop_and_mobile():
    check_menu(r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(0, 'utf8');
let mounted, update, resize, clicked, ready = false;
const label = {appendChild(el) {assert.ok(!mounted); mounted = el; el.isConnected = true;}};
const value = {parentElement: {querySelector: key => key === '.f50-hero-stat-k' ? label : null}};
const root = {querySelector: sel => ready && sel === '#f50-hero-ap' ? value : null};
const doc = {body: {getAttribute: () => 'admin-home'}, getElementById: () => root,
  createElement: () => ({setAttribute(k,v) {this[k] = v;}, addEventListener(k,v) {this[k] = v;},
    remove() { mounted = null; }})};
const mq = {matches:false, addEventListener(_, cb) { resize = cb; }, removeEventListener() {}};
const win = {matchMedia: () => mq, F50Hotspot: {choose: btn => clicked = btn}};
class Observer {constructor(fn) {update = fn;} observe() {} disconnect() {}}
const api = new Function('baseclass', 'rpc', 'document', 'window', 'MutationObserver', src)(
  {extend: api => api}, {declare: () => () => {}}, doc, win, Observer);
const items = ['home', 'network/wireless'].map(rel => ({rel, href:'/' + rel}));
api.syncHomeShortcuts([{items}]);
assert.ok(!mounted);
ready = true;
update();
assert.equal(mounted.className, 'f50-home-qr');
assert.equal(mounted['aria-label'], '分享热点二维码');
assert.equal(mounted.type, 'button');
mounted.click();
assert.equal(clicked, mounted);
mq.matches = true;
resize();
update();
assert.equal(mounted, clicked);
api.syncHomeShortcuts([{items:items.slice(0,1)}]);
assert.equal(mounted, null);
""")


def test_hotspot_link_waits_for_the_local_ap():
    check_menu(r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(0, 'utf8');
let mount, change, ready = false, focused = 0, scrolled = 0;
const ap = {closest: () => null, focus() { focused++; }, scrollIntoView() { scrolled++; }};
const view = {dataset: {}, addEventListener() {}, querySelector(selector) {
  if (selector === '.f50r-workspace') return {};
  if (ready && selector === '.f50r-pair a[href$="/network/wireless"]')
    return {closest: selector => selector === '.f50r-card' ? ap : null};
  return null;
}};
const doc = {getElementById: id => id === 'view' ? view : null};
class Observer {
  constructor(fn) { mount = () => fn([{addedNodes: [{nodeType:1, classList:{contains:()=>false}}]}]); }
  observe() {}
  takeRecords() {}
}
const loc = {hash: '#f50-hotspot'};
const api = new Function('baseclass','rpc','document','window','MutationObserver','location',src)(
  {extend: api => api}, {declare: () => () => {}}, doc, {addEventListener: (event, fn) => {
    if (event === 'hashchange') change = fn;
  }}, Observer, loc);
api.initDisclosures('admin-network-wifi-repeater');
assert.equal(scrolled, 0);
ready = true;
mount();
mount();
assert.equal(focused, 1);
assert.equal(scrolled, 1);
assert.equal(ap.tabIndex, -1);
loc.hash = '';
change();
mount();
assert.equal(scrolled, 1);
loc.hash = '#f50-hotspot';
change();
assert.equal(scrolled, 2);
""")


def test_phone_sms_selection_only_moves_the_conversation_list():
    check_menu(r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(0, 'utf8');
let click, attach, resize, bulk = false, field;
const viewport = {matches: true, addEventListener: (_, cb) => { resize = cb; }};
const win = {innerWidth: 390, matchMedia: () => viewport, requestAnimationFrame: cb => cb()};
const view = {dataset: {}, querySelector: sel => sel === '#mud-sms-text' && field,
  addEventListener: (event, fn) => { if (event === 'click') click = fn; }};
const doc = {getElementById: id => id === 'view' ? view : null};
class Observer {
  constructor(fn) { attach = fn; }
  observe() {}
  disconnect() { attach = null; }
}
const api = new Function('baseclass','rpc','document','window','MutationObserver',src)(
  {extend: api => api}, {declare: () => () => {}}, doc, win, Observer);
api.initDisclosures('admin-modem-sms');
const original = '输入短信内容（Enter 发送，Shift+Enter 换行）';
field = {placeholder: original, hasAttribute: () => false, setAttribute(k,v) { this[k] = v; }};
attach();
assert.equal(attach, null);
assert.equal(field.placeholder, '写短信');
assert.equal(field['aria-label'], original);
viewport.matches = false;
resize();
assert.equal(field.placeholder, original);
const list = {isConnected: true, scrollTop: 10, getBoundingClientRect: () => ({top: 20, bottom: 120}),
  querySelector: () => target};
const target = {closest: s => s === '.is-select-mode' ? bulk : s === '#mud-sms-convs' ? list : target,
  getBoundingClientRect: () => ({top: 110, bottom: 155})};
bulk = true;
click({target});
assert.equal(list.scrollTop, 10);
bulk = false;
click({target});
assert.equal(list.scrollTop, 45);
win.innerWidth = 1024;
click({target});
assert.equal(list.scrollTop, 45);
""")


def test_mobile_sms_bubbles_do_not_shrink_below_content_height():
    root = Path(__file__).resolve().parents[1]
    css = styles.render("main.css", (root / "htdocs/luci-static/airwork/main.css").read_text(encoding="utf-8"))
    rules = re.findall(r"\.mud-sms\s+\.mud-bub:has\(\.mud-del\)\s*\{([^}]*)\}", css)
    assert rules, "expected mobile .mud-bub:has(.mud-del) touch-target rule in assembled F50 main.css"
    for body in rules:
        if "min-height" in body:
            assert re.search(r"\bflex-shrink\s*:\s*0\b", body), (
                "definite min-height on .mud-bub inside flex-column .mud-msgs requires flex-shrink: 0"
            )
