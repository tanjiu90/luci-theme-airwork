"""Validate the USB disclosure with LuCI controls and kernel-name fixtures."""
from pathlib import Path
import subprocess


def test_native_usb_action_routing():
    js = Path(__file__).resolve().parents[1] / "htdocs/luci-static/airwork/usb.js"
    subprocess.run(["node", "-e", r"""
const assert = require('node:assert/strict');
const src = require('node:fs').readFileSync(process.argv[1], 'utf8');
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.events = {}; }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren() { this.children = []; }
  addEventListener(kind, fn) { this.events[kind] = fn; }
  querySelector(tag) { return this.children.find(c => c.tag === tag); }
}
async function fixture({page='network', write=true, fail=false, wired='eth2 eth3 eth4', phy='', changed=false}={}) {
  const root = new Element('details'), body = new Element('.aw-usb-body');
  root.append(body);
  root.open = true;
  root.dataset = {usbNet:wired, usbPhys:phy, network:'/network', wifi:'/wireless'};
  const calls = [];
  const devices = ['eth2','eth3','eth4'].map(name => ({
    getName: () => name, isBridgePort: () => name === 'eth4', getCarrier: () => name === 'eth2',
    getNetworks: () => name === 'eth2' ? [{getName: () => 'wan'}] : []
  }));
  const L = {
    loaded: true, hasViewPermission: () => write,
    require: async key => {
      assert.equal(key, 'network');
      if (fail) throw Error('no status');
      return {getDevices: async () => devices};
    },
    dom:{findClassInstance: () => ({setValue: v => calls.push('select ' + v)})}
  };
  let field, observed;
  class Observer {
    constructor(fn) { observed = fn; }
    disconnect() {}
    observe() {}
  }
  const add = {closest:()=>null, click() {
    calls.push('add');
    field = {getAttribute:()=>String(changed),querySelectorAll:()=>[{dataset:{value:'eth3'}}]};
    observed();
  }};
  const edit = {closest:()=>null, click() { calls.push('edit'); }};
  // In LuCI both the navigation <li> and its content have data-tab="interface".
  // The first bare match is a label and contains neither rows nor an Add button.
  const label = {querySelector:()=>null, querySelectorAll:()=>[]};
  const rows = [{dataset:{sid:'wan'},querySelector:s=>s.includes('.cbi-button-edit')?edit:null}];
  const document = {getElementById:()=>root, documentElement:{lang:'en'}, body:{dataset:{page:'admin-network-'+page}},
    querySelector:s=>s.includes('_new_')?field:s==='#view [data-tab="interface"]'?label:
      s==='#view [data-tab="interface"] .cbi-section-create > .cbi-button-add'?add:null,
    querySelectorAll:s=>s==='#view [data-tab="interface"] tr[data-sid]'?rows:[],
    createElement:tag=>new Element(tag)};
  new Function('window','document','MutationObserver',src)({L,location:{hash:''}},document,Observer);
  assert.deepEqual(body.children, []);
  root.events.toggle();
  await new Promise(r=>setImmediate(r));
  assert.deepEqual(calls, []);
  const controls = body.children.flatMap(c=>c.children);
  return {calls, buttons:controls.filter(c=>c.tag==='button'), links:controls.filter(c=>c.tag==='a')};
}
(async()=>{
  const normal = await fixture();
  assert.deepEqual(normal.buttons.map(b=>b.textContent),['Edit wan','Add interface']);
  normal.buttons.forEach(b=>b.events.click());
  assert.deepEqual(normal.calls,['edit','add','select eth3']);
  const changed = await fixture({changed:true});
  changed.buttons[1].events.click();
  assert.deepEqual(changed.calls,['add']);
  for (const flags of [{write:false},{fail:true},{wired:''},{wired:'missing'},{wired:'eth4'}])
    assert.equal((await fixture(flags)).buttons.length,0);
  const wifi = await fixture({page:'wireless',wired:'eth3'});
  assert.equal(wifi.links[0].href,'/network#aw-usb');
  assert.equal((await fixture({wired:'',phy:'phy2'})).links[0].href,'/wireless#aw-usb');
})().catch(err=>{console.error(err);process.exitCode=1;});
""", str(js)], check=True, timeout=10)
