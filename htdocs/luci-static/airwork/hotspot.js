// All hotspot entry points share the same runtime checks and local QR renderer.
(() => {
  'use strict';
  const tr = (cn, en) => /^zh/i.test(document.documentElement.lang) ? cn : en;
  function part(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  // A scan shares the AP credential. Keep it out of markup, URLs and storage.
  const scriptURL = document.currentScript?.src;
  let encoder, sharing = false;
  function loadEncoder() {
    if (!encoder) encoder = new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      const url = new URL('qr-encoder.js', scriptURL);
      url.search = new URL(scriptURL).search;
      if (url.origin !== location.origin) return reject();
      tag.src = url.href;
      tag.onload = () => typeof window.AirworkQR === 'function' ? resolve(window.AirworkQR) : reject();
      tag.onerror = () => { tag.remove(); reject(); };
      document.head.append(tag);
    }).catch(() => { encoder = null; throw new Error('QR encoder unavailable'); });
    return encoder;
  }

  function authType(encryption) {
    if (typeof encryption !== 'string') return null;
    switch (encryption.split('+')[0]) {
      case 'none': return 'nopass';
      case 'psk': case 'psk2': case 'psk-mixed': case 'sae-mixed': return 'WPA';
      case 'sae': return 'SAE';
      default: return null;
    }
  }

  function wifiPayload(cfg) {
    const type = authType(cfg.encryption);
    const escape = value => value.replace(/[\\;,:"]/g, '\\$&');
    if (!type || typeof cfg.ssid !== 'string' || !cfg.ssid || /[\0\r\n]/.test(cfg.ssid)) return null;
    const pass = cfg.key;
    if (type !== 'nopass' && (typeof pass !== 'string' || !pass || /^\*+$|[\0\r\n]/.test(pass))) return null;
    return 'WIFI:T:' + type + ';S:' + escape(cfg.ssid) + ';' +
      (type === 'nopass' ? '' : 'P:' + escape(pass) + ';') + (cfg.hidden === '1' ? 'H:true;' : '') + ';';
  }

  function eligible(net, radio, permitted = L.hasViewPermission?.() === true) {
    return permitted && net.getMode?.() === 'ap' &&
      net.get('disabled') !== '1' && radio.get('disabled') !== '1' && net.isUp() &&
      net.getActiveBSSID?.() && net.getActiveBSSID() !== '00:00:00:00:00:00' &&
      !!net.getSSID() && !!authType(net.get('encryption'));
  }

  function showCode(draw, payload, ssid, label) {
    const body = part('div', 'aw-wifi-qr');
    const canvas = part('canvas', '');
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', tr('扫码连接热点', 'Scan to join the hotspot'));
    draw(payload, canvas);
    body.append(part('strong', '', ssid), part('span', '', label), canvas,
      part('p', '', tr('用手机相机扫码连接，仅向可信任的人展示。', 'Scan with a phone camera to join. Only show this code to people you trust.')));
    const modal = window.AirworkUI.openModal({
      title: tr('分享热点', 'Share hotspot'), size: 'sm', body,
      onClose: () => {
        canvas.width = 0;
        document.removeEventListener('visibilitychange', hide);
        window.removeEventListener('pagehide', hide);
      }
    });
    function hide() {
      canvas.width = 0;
      modal.close();
    }
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', hide);
  }

  async function shareAP(net, radio, label, trigger, busy = () => false, permitted) {
    if (sharing || busy() || !eligible(net, radio, permitted)) return;
    sharing = true;
    trigger.setAttribute('aria-busy', 'true');
    const notice = (cn, en) => window.AirworkUI.toast(tr(cn, en), { type: 'warn' });
    try {
      const sid = net.getName();
      const [uci, rpc, draw] = await Promise.all([L.require('uci'), L.require('rpc'), loadEncoder()]);
      // Request only the selected wifi-iface. Never identify a network by SSID.
      const read = rpc.declare({ object: 'uci', method: 'get', params: ['config', 'section'], expect: { values: {} } });
      const info = rpc.declare({ object: 'iwinfo', method: 'info', params: ['device'], expect: { '': {} } });
      const ifname = net.getIfname();
      // Some LuCI builds expose live radio details only through their wireless list.
      const current = () => info(ifname).catch(async () => {
        const devices = rpc.declare({ object: 'luci-rpc', method: 'getWirelessDevices', expect: { '': {} } });
        const interfaces = (await devices())[radio.getName()]?.interfaces || [];
        const matches = interfaces.filter(item => item.section === sid && item.ifname === ifname);
        return matches.length === 1 ? matches[0].iwinfo || {} : {};
      });
      const [cfg, runtime, pending] = await Promise.all([read('wireless', sid), current(), uci.changes()]);
      if (document.hidden || !trigger.isConnected || !eligible(net, radio, permitted) || busy()) return;
      if (pending.wireless?.length) return notice('请先应用或撤销无线设置的更改。', 'Apply or discard pending wireless changes first.');
      const local = uci.get('wireless', sid);
      const auth = runtime.encryption?.authentication || [];
      const type = authType(cfg.encryption);
      const matches = type === 'nopass' ? runtime.encryption?.enabled === false :
        runtime.encryption?.enabled && auth.includes(type === 'SAE' ? 'sae' : 'psk');
      if (!local || cfg['.type'] !== 'wifi-iface' || cfg.mode !== 'ap' || cfg.disabled === '1' ||
          cfg.device !== radio.getName() || runtime.mode !== 'Master' || !matches ||
          runtime.bssid !== net.getActiveBSSID() || cfg.ssid !== runtime.ssid || cfg.ssid !== net.getSSID() ||
          ['mode', 'device', 'ssid', 'encryption', 'key', 'hidden', 'disabled'].some(key => local[key] !== cfg[key])) {
        return notice('热点状态已变化，请刷新页面后重试。', 'Hotspot state changed. Reload and try again.');
      }
      const payload = wifiPayload(cfg);
      if (!payload) return notice('无法读取此热点的共享信息。', 'Hotspot credentials are unavailable.');
      showCode(draw, payload, cfg.ssid, label);
    } catch {
      notice('无法生成二维码，请检查权限后重试。', 'Could not create the QR code. Check your permissions and try again.');
    } finally {
      sharing = false;
      trigger.removeAttribute('aria-busy');
    }
  }

  const warn = message => window.AirworkUI.toast(message, { type: 'warn' });

  async function choose(trigger) {
    if (sharing || trigger.hasAttribute('aria-busy')) return;
    trigger.setAttribute('aria-busy', 'true');
    try {
      // A status page's write flag does not establish wireless configuration access.
      const rpc = await L.require('rpc');
      const access = rpc.declare({ object: 'session', method: 'access',
        params: ['scope', 'object', 'function'], expect: { access: false } });
      if (await access('uci', 'wireless', 'write') !== true)
        return warn(tr('分享热点需要无线配置权限。', 'Wireless configuration access is required.'));
      const [network, uci] = await Promise.all([L.require('network'), L.require('uci')]);
      await uci.load('wireless');
      const devices = await network.getWifiDevices();
      const groups = await Promise.all(devices.map(async radio => {
        const nets = await radio.getWifiNetworks();
        return nets.filter(net => eligible(net, radio, true)).map(net => ({
          net, radio, label: radio.getName() + ' · ' + net.getIfname()
        }));
      }));
      if (!trigger.isConnected || document.hidden) return;
      const sources = groups.flat();
      if (!sources.length) return warn(tr('没有正在广播且可分享的本机热点。', 'No active local hotspot is available to share.'));
      const share = source => shareAP(source.net, source.radio, source.label, trigger, undefined, true);
      if (sources.length === 1) return await share(sources[0]);
      const body = part('div', 'aw-hotspot-choices');
      for (const source of sources) {
        const option = part('button', 'btn', source.net.getSSID() + ' · ' + source.label);
        option.type = 'button';
        option.addEventListener('click', () => {
          modal.close();
          share(source);
        });
        body.append(option);
      }
      const modal = window.AirworkUI.openModal({ title: tr('选择要分享的本机热点', 'Choose a hotspot to share'), size: 'sm', body });
    } catch {
      warn(tr('无法读取本机热点，请检查无线配置权限。', 'Check your wireless configuration access.'));
    } finally {
      trigger.removeAttribute('aria-busy');
    }
  }

  window.AirworkHotspot = { choose, eligible, shareAP };
})();
