/* Airwork wireless overview. Leave LuCI in charge of polling and actions. */
(() => {
  'use strict';

  const view = document.querySelector('#view');
  if (!view || document.body.dataset.page !== 'admin-network-wireless') return;
  const zh = /^zh/i.test(document.documentElement.lang);
  const modes = new Map();
  const expanded = new Set();

  function part(tag, cls, text) {
    const el = document.createElement(tag);
    el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  function band(mhz) {
    if (mhz >= 2400 && mhz < 2500) return '2.4';
    if (mhz >= 4900 && mhz < 5925) return '5';
    if (mhz >= 5925 && mhz <= 7125) return '6';
    return null;
  }

  function decode(mode) {
    const m = /^(EHT|HE|VHT|HT)(20|40|80|160|320|80\+80)(?:[+-])?$/.exec(mode);
    return m && { generation: { EHT: 7, HE: 6, VHT: 5, HT: 4 }[m[1]], width: m[2] };
  }

  // Some radios share one PHY. Query an active interface, never the radio ID.
  // Reuse the result until the interface, frequency or operating config changes.
  async function readMode(radio, nets, freq, channel, info) {
    const net = nets.find(n => n.isUp() && +n.ubus('net', 'iwinfo', 'frequency') === freq);
    if (!net) return null;
    const name = net.getIfname();
    const id = radio.getName();
    const key = [name, freq, channel, radio.ubus('dev', 'config', 'htmode')].join('/');
    if (modes.get(id)?.key !== key) {
      const result = info(name).then(data =>
        +data.frequency === freq && +data.channel === channel ? decode(data.htmode) : null
      ).catch(() => null);
      modes.set(id, { key, result });
    }
    return modes.get(id).result;
  }

  function remember(details, id) {
    details.open = expanded.has(id);
    details.ontoggle = () => {
      if (!details.isConnected) return;
      if (details.open) expanded.add(id);
      else expanded.delete(id);
    };
  }

  function showRadio(node, id, freq, channel, mode, configured) {
    const driver = node.querySelector('big strong')?.textContent;
    if (!node.isConnected || !driver || !band(freq) || !channel) return;
    const title = part('span', 'aw-radio-title');
    title.append(part('strong', '', band(freq) + ' GHz Wi-Fi'));
    if (mode) {
      const prefix = configured ? (zh ? '配置 ' : 'Configured ') : '';
      title.append(part('span', 'aw-radio-generation', prefix + 'Wi-Fi ' + mode.generation));
    }
    const details = part('details', 'aw-radio-details');
    const summary = part('summary', '');
    title.append(part('span', 'aw-radio-toggle', zh ? '详情' : 'Details'));
    remember(details, id);
    const metrics = part('span', 'aw-radio-metrics');
    function metric(label, value) {
      const field = part('span', '', label + ' ');
      field.append(part('b', '', value));
      metrics.append(field);
    }
    metric(zh ? '信道' : 'Channel', channel);
    if (mode) {
      const width = configured ? (zh ? '配置带宽' : 'Configured width') : (zh ? '带宽' : 'Width');
      metric(width, mode.width + ' MHz');
    }
    metric(zh ? '工作频率' : 'Frequency', freq + ' MHz');
    summary.append(title);
    details.append(summary, metrics, part('div', 'aw-radio-driver', id + ' · ' + driver));
    const row = node.closest('tr[data-sid]');
    row.classList.add('aw-band-row');
    const scan = row.querySelector('.cbi-section-actions button.cbi-button-action');
    const add = row.querySelector('.cbi-section-actions button.cbi-button-add');
    if (scan && !scan.classList.contains('spinning')) scan.textContent = zh ? '扫描并连接' : 'Scan & join';
    if (add && !add.classList.contains('spinning')) add.textContent = zh ? '添加热点' : 'Add hotspot';
    node.className = 'aw-radio';
    node.replaceChildren(details);
  }

  // LuCI repaints the badge div and status cell on every poll. Keep its
  // original data in the disclosure and leave all action handlers in place.
  function showNetwork(row, net, radio) {
    const cell = row.querySelector('[data-name="_stat"]');
    const badge = row.querySelector('[data-name="_badge"]');
    const native = cell?.firstElementChild;
    if (!native || !badge || native.querySelector('.aw-link-details')) return;
    const mode = net.getMode();
    const client = mode === 'sta' || mode === 'sta-wds';
    const ap = mode === 'ap' || mode === 'ap-wds';
    if ((!client && !ap) || native.querySelector('a') || !native.querySelector('.nowrap')) {
      row.classList.remove('aw-link-row');
      badge.querySelector('.aw-link-role')?.remove();
      return;
    }
    const disabled = +net.get('disabled') === 1 || +radio.get('disabled') === 1;
    const active = !disabled && net.isUp() && !native.querySelector('em') &&
      net.getActiveBSSID() && net.getActiveBSSID() !== '00:00:00:00:00:00';
    const role = client ? (zh ? '路由器连接的 Wi-Fi' : 'Upstream Wi-Fi') : (zh ? '路由器发出的热点' : 'Local hotspot');
    const state = disabled ? (zh ? '已禁用' : 'Disabled')
      : client ? (active ? (zh ? '已连接' : 'Connected') : (zh ? '未连接' : 'Disconnected'))
      : active ? (zh ? '已开启' : 'Broadcasting') : (zh ? '未启动' : 'Inactive');
    const details = part('details', 'aw-link-details');
    const summary = part('summary', '');
    const ssid = net.getSSID() || (zh ? '未指定名称' : 'No SSID');
    summary.title = zh ? '查看无线参数' : 'View wireless details';
    summary.append(part('strong', 'aw-link-name', ssid),
      part('span', active ? 'aw-link-state is-up' : 'aw-link-state', state),
      part('span', 'aw-radio-toggle', zh ? '详情' : 'Details'));
    const meta = part('div', 'aw-link-meta');
    const signal = badge.querySelector('[data-signal]');
    if (+signal?.dataset.signal < 0 && active) {
      const value = +signal.dataset.signal;
      meta.append(part('div', '', (zh ? '信号强度 ' : 'Signal ') + value + ' dBm'));
    }
    if (+signal?.dataset.noise < 0 && active)
      meta.append(part('div', '', (zh ? '背景噪声 ' : 'Noise ') + (+signal.dataset.noise) + ' dBm'));
    const label = badge.querySelector('.aw-link-role') || part('span', 'aw-link-role');
    label.textContent = role;
    label.classList.toggle('is-client', client);
    if (!label.parentNode) badge.append(label);
    row.classList.add('aw-link-row');
    remember(details, net.getName());
    details.append(summary, meta);
    // The native restart poll reads _stat > div even for non-radio rows.
    const original = part('div', '');
    original.append(...native.childNodes);
    meta.prepend(original);
    native.append(details);
  }

  const tr = (cn, en) => zh ? cn : en;
  function button(text, action, cls = 'aw-wifi-action') {
    const el = part('button', cls, text);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }

  const eligible = (net, radio) => window.AirworkHotspot?.eligible(net, radio);
  function shareButton(net, radio, label) {
    const btn = button(tr('分享', 'Share'), () => window.AirworkHotspot.shareAP(net, radio, label, btn, () => applying), 'aw-wifi-action aw-wifi-share');
    btn.title = tr('分享热点二维码', 'Share Wi-Fi QR code');
    btn.setAttribute('aria-label', btn.title + ' · ' + label + ' · ' + net.getSSID());
    btn.setAttribute('aria-haspopup', 'dialog');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 20 20');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', 'M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM11 11h3v3h-3zM17 11h1v4M11 17v1h3M17 17h1v1h-1z');
    svg.append(path);
    btn.prepend(svg);
    return btn;
  }

  function syncShare(row, group, net) {
    const cell = row.querySelector('[data-name="_stat"]');
    if (!cell) return;
    const prev = cell.querySelector('.aw-wifi-share');
    if (!eligible(net, group.radio) || cell.querySelector('a, em') || cell.hasAttribute('restart')) {
      prev?.remove();
      return;
    }
    // Polls may replace the network object even when the same AP is active.
    // Preserve keyboard focus and an in-flight click across those refreshes.
    const id = JSON.stringify([group.id, group.label, net.getName(), net.getIfname(), net.getActiveBSSID(), net.getSSID()]);
    if (prev && prev.airworkId === id) return;
    const control = shareButton(net, group.radio, group.label);
    control.airworkId = id;
    control.airworkSSID = net.getSSID();
    control.airworkBand = group.label;
    if (prev) prev.replaceWith(control);
    else cell.append(control);
  }

  // Travelmate owns the station flags. A standby station is intentionally
  // disabled in wireless, while its matching Travelmate profile stays enabled.
  function profile(uci, sta) {
    return uci.sections('travelmate', 'uplink').find(p => p.device === sta.device &&
      p.ssid === sta.ssid && (p.bssid || '').toLowerCase() === (sta.bssid || '').toLowerCase());
  }

  function setOptions(uci, config, id, options) {
    for (const [key, value] of Object.entries(options)) uci.set(config, id, key, value);
  }

  function selectUplink(ctx, group, choice) {
    const { uci } = ctx;
    const device = group.id;
    const iface = uci.get('travelmate', 'global', 'trm_iface');
    const stations = uci.sections('wireless', 'wifi-iface').filter(n =>
      n.mode === 'sta' && n.network === iface);
    // Keep the current association on the other band. Travelmate will
    // activate a standby profile on loss of the shared WAN.
    const other = ctx.groups.find(g => g !== group && g.connected);
    const standby = !!other;
    for (const sta of stations.filter(n => n.device === device)) {
      const p = profile(uci, sta);
      const selected = choice?.saved === sta['.name'];
      if (p) uci.set('travelmate', p['.name'], 'enabled', selected ? '1' : '0');
      uci.set('wireless', sta['.name'], 'disabled', selected && !standby ? '0' : '1');
    }
    if (!choice) {
      // Hand off immediately when the active connection is switched off.
      const next = ctx.groups.find(g => g !== group && g.selected);
      if (group.connected && !other && next)
        uci.set('wireless', next.selected['.name'], 'disabled', '0');
      return;
    }
    if (!choice.saved) {
      let i = 1;
      while (uci.get('wireless', 'trm_uplink' + i)) i++;
      const id = uci.add('wireless', 'wifi-iface', 'trm_uplink' + i);
      const data = { device, ssid: choice.ssid };
      setOptions(uci, 'wireless', id, { ...data, network: iface, mode: 'sta',
        disabled: standby ? '1' : '0', encryption: choice.encryption });
      if (choice.key) uci.set('wireless', id, 'key', choice.key);
      const p = uci.add('travelmate', 'uplink');
      setOptions(uci, 'travelmate', p, { ...data, enabled: '1' });
    }
    uci.set('wireless', device, 'disabled', '0');
  }

  let applying = false;
  async function applyWifi(ctx, change) {
    const { ui, uci } = ctx;
    if (applying || !L.hasViewPermission()) return;
    applying = true;
    try {
      const pending = await uci.changes();
      if (Object.values(pending).some(entries => entries.length)) {
        ui.addNotification(null, part('p', '', tr('请先应用或撤销待处理的修改。', 'Apply or discard pending changes first.')));
        return;
      }
      // A long scan may overlap with a Travelmate failover or another tab.
      const [wireless, travelmate] = await Promise.all([uci.callLoad('wireless'), uci.callLoad('travelmate')]);
      const stale = (pkg, live) => uci.sections(pkg).length !== Object.keys(live).length ||
        Object.keys(live).some(id => {
          const local = uci.get(pkg, id);
          return !local || ['device', 'ssid', 'bssid', 'network', 'mode', 'enabled', 'trm_enabled', 'trm_iface']
            .some(k => String(local[k] ?? '') !== String(live[id][k] ?? '')) ||
            (local.mode !== 'sta' && live[id].disabled !== local.disabled);
        });
      if (stale('wireless', wireless) || stale('travelmate', travelmate)) {
        ui.addNotification(null, part('p', '', tr('配置已变化，请刷新后重试。', 'Configuration changed. Reload and try again.')));
        return;
      }
      change();
      await uci.save();
      await ui.changes.init();
      ui.changes.apply(true);
    } catch {
      ui.addNotification(null, part('p', '', tr('保存失败，请刷新并检查待处理的修改。', 'Save failed. Reload and review pending changes.')), 'error');
    } finally {
      applying = false;
    }
  }

  function confirmWifi(ctx, title, message, label, action) {
    const footer = part('div', 'right');
    footer.append(button(tr('取消', 'Cancel'), () => ctx.ui.hideModal(), 'btn'),
      button(label, () => { ctx.ui.hideModal(); action(); }, 'cbi-button cbi-button-action important'));
    ctx.ui.showModal(title, [part('p', '', message), footer]);
  }

  function security(enc) {
    if (!enc || enc.wep) return null;
    if (enc.enabled === false) return 'none';
    if (enc.authentication?.includes('sae')) return 'sae';
    if (enc.authentication?.includes('psk') && enc.wpa?.includes(2)) return 'psk2';
    return null;
  }

  function joinWifi(ctx, group, choice) {
    const { ui } = ctx;
    const footer = part('div', 'right');
    const form = part('div', 'aw-wifi-join');
    form.append(part('strong', '', choice.ssid));
    const password = part('input', '');
    if (!choice.saved && choice.encryption !== 'none') {
      password.type = 'password';
      password.autocomplete = 'new-password';
      password.placeholder = tr('Wi-Fi 密码', 'Wi-Fi password');
      password.setAttribute('aria-label', password.placeholder);
      form.append(password);
    } else if (choice.encryption === 'none') {
      form.append(part('p', '', tr('此网络未加密。', 'This network is unencrypted.')));
    }
    const standby = ctx.groups.some(g => g !== group && g.connected);
    form.append(part('p', '', standby
      ? tr('另一无线设备正在上网。此网络将作为备用入口。', 'This will be a backup while another radio is online.')
      : tr('连接时同频热点可能短暂中断。', 'The hotspot on this band may pause briefly.')));
    const submit = () => {
      if (form.contains(password)) {
        const key = password.value;
        const hex = choice.encryption === 'psk2' && /^[a-f0-9]{64}$/i.test(key);
        if (!hex && (key.length < 8 || new TextEncoder().encode(key).length > 63)) {
          password.setCustomValidity(tr('请输入 8 至 63 字节的密码。', 'Enter an 8–63 byte password.'));
          password.reportValidity();
          return;
        }
        choice.key = key;
        password.value = '';
      }
      ui.hideModal();
      applyWifi(ctx, () => selectUplink(ctx, group, choice));
    };
    password.onkeydown = ev => { if (ev.key === 'Enter') submit(); };
    password.oninput = () => password.setCustomValidity('');
    footer.append(button(tr('取消', 'Cancel'), () => { password.value = ''; ui.hideModal(); }, 'btn'),
      button(standby ? tr('设为备用', 'Use as backup') : tr('连接', 'Connect'), submit, 'cbi-button cbi-button-action important'));
    ui.showModal(group.label + ' · ' + tr('连接 Wi-Fi', 'Join Wi-Fi'), [form, footer]);
    if (form.contains(password)) password.focus();
  }

  async function scanWifi(ctx, group) {
    const { ui, uci } = ctx;
    const list = part('ul', 'aw-wifi-picker');
    const footer = part('div', 'right');
    const refresh = button(tr('重新扫描', 'Scan again'), () => scanWifi(ctx, group), 'btn');
    refresh.disabled = true;
    footer.append(button(tr('取消', 'Cancel'), () => ui.hideModal(), 'btn'), refresh);
    list.append(part('li', 'spinning', tr('正在搜索附近的 Wi-Fi…', 'Searching for Wi-Fi…')));
    ui.showModal(group.label + ' · ' + tr('选择 Wi-Fi', 'Choose Wi-Fi'), [list, footer]);
    try {
      const results = await group.radio.getScanList();
      if (!list.isConnected) return;
      list.replaceChildren();
      const seen = new Set();
      for (const bss of results.sort((a, b) => b.signal - a.signal)) {
        if (!bss.ssid || (bss.mode && bss.mode !== 'Master') || ctx.local.has(bss.bssid?.toLowerCase())) continue;
        const encryption = security(bss.encryption);
        const saved = group.stations.find(s => s.ssid === bss.ssid &&
          (!s.bssid || s.bssid.toLowerCase() === bss.bssid?.toLowerCase()) && profile(uci, s));
        const id = JSON.stringify([bss.ssid, encryption, saved?.['.name']]);
        if (seen.has(id)) continue;
        seen.add(id);
        const choice = { ssid: bss.ssid, encryption, saved: saved?.['.name'] };
        const item = part('li', '');
        const pick = button('', () => joinWifi(ctx, group, choice), 'aw-wifi-pick');
        const auth = { none: tr('开放', 'Open'), sae: 'WPA3', psk2: 'WPA2' }[encryption];
        pick.disabled = !saved && (!auth || group.stations.some(s => s.ssid === bss.ssid && !s.bssid));
        const info = [saved && tr('已保存', 'Saved'), auth, bss.signal && bss.signal + ' dBm'].filter(Boolean);
        pick.append(part('strong', '', bss.ssid), part('span', '', pick.disabled ? tr('请用高级设置', 'Use advanced settings') : info.join(' · ')));
        item.append(pick);
        list.append(item);
      }
      if (!list.childElementCount) list.append(part('li', '', tr('未找到可用网络。', 'No networks found.')));
    } catch {
      list.replaceChildren(part('li', '', tr('扫描失败，请重试。', 'Scan failed. Please try again.')));
    } finally {
      refresh.disabled = false;
    }
  }

  function wifiPane(ctx, group, client, ap) {
    const { uci } = ctx;
    const pane = part('div', client ? 'aw-wifi-in' : 'aw-wifi-out');
    const title = client ? tr('连接 Wi-Fi', 'Join Wi-Fi') : tr('发出热点', 'Local hotspot');
    const head = part('div', 'aw-wifi-line');
    const body = part('div', 'aw-wifi-line');
    const other = ctx.groups.find(g => g !== group && g.connected);
    const enabled = client ? !!group.selected : ap.enabled;
    const active = client ? group.connected : ap.active;
    let name, status, action, toggle;
    if (client) {
      name = group.selected?.ssid || (other
        ? tr('共用 ' + other.label + ' 入口', 'Via ' + other.label)
        : tr('选择上网 Wi-Fi', 'Choose Wi-Fi'));
      status = active ? tr('已连接', 'Connected') : !enabled ? tr('已关闭', 'Off')
        : other ? tr('备用', 'Standby') : tr('未连接', 'Disconnected');
      action = button(enabled ? tr('换网络', 'Change') : tr('选择网络', 'Choose'), () => scanWifi(ctx, group));
      toggle = () => {
        if (!enabled) return scanWifi(ctx, group);
        const backup = ctx.groups.find(g => g !== group && g.selected);
        const hint = other ? tr('热点继续共用当前入口。', 'Hotspots keep using the active uplink.')
          : backup ? tr('将尝试通过 ' + backup.label + ' 上网，切换时可能短暂断网。', 'Will try ' + backup.label + '. Internet access may pause.')
          : tr('这是唯一开启的 Wi-Fi 入口。关闭后，热点可能无法上网。', 'Hotspots may lose internet access.');
        confirmWifi(ctx, tr('关闭 Wi-Fi 连接？', 'Turn off the uplink?'), hint, tr('关闭连接', 'Turn off'),
          () => applyWifi(ctx, () => selectUplink(ctx, group, null)));
      };
    } else {
      name = ap.ssid;
      status = !enabled ? tr('已关闭', 'Off') : active ? tr('已开启', 'On') : tr('未启动', 'Inactive');
      action = button(tr('编辑', 'Edit'), () => ap.edit.click());
      const change = () => applyWifi(ctx, () => {
        uci.set('wireless', ap.id, 'disabled', enabled ? '1' : '0');
        if (!enabled) uci.set('wireless', group.id, 'disabled', '0');
      });
      toggle = () => enabled ? confirmWifi(ctx, tr('关闭热点？', 'Turn off hotspot?'),
        tr('连接到此热点的设备将断开，包括可能正在使用的管理页面。', 'Devices using this hotspot will disconnect, including this session if connected.'),
        tr('关闭热点', 'Turn off'), change) : change();
    }
    const control = button('', toggle, 'aw-wifi-switch');
    control.setAttribute('role', 'switch');
    control.setAttribute('aria-label', group.label + ' ' + title + (enabled ? ' ' + name : ''));
    control.setAttribute('aria-checked', String(enabled));
    control.disabled = !L.hasViewPermission();
    action.disabled = client ? control.disabled : ap.edit.disabled;
    const text = part('div', 'aw-wifi-desc');
    text.append(part('strong', '', name));
    if (!client || enabled) text.append(part('span', active ? 'is-up' : '', status));
    head.append(part('strong', '', title), control);
    if (!client && ap.active && eligible(ap.net, group.radio)) {
      const actions = part('div', 'aw-wifi-tools');
      actions.append(shareButton(ap.net, group.radio, group.label), action);
      body.classList.add('aw-wifi-shareable');
      body.append(text, actions);
    } else {
      body.append(text, action);
    }
    pane.append(head, body);
    return pane;
  }

  // Identify the bus from a complete sysfs path component only. Radio IDs,
  // driver names and a second radio on the same band do not imply USB.
  function radioGroups(radios) {
    const groups = radios.map(radio => {
      const id = radio.getName();
      const path = radio.get('path') || radio.ubus?.('dev', 'config', 'path');
      const usb = typeof path === 'string' && /(?:^|\/)usb\d+(?:\/|$)/i.test(path);
      const ghz = { '2g': '2.4', '5g': '5', '6g': '6' }[radio.get('band')];
      return { id, radio, ghz, usb, stations: [], aps: [], connected: false };
    });
    for (const g of groups) {
      const duplicate = g.ghz && groups.some(other => other !== g && other.ghz === g.ghz);
      g.source = g.usb ? 'USB · ' + g.id : duplicate ? g.id : '';
      g.label = [g.ghz && g.ghz + ' GHz', g.source].filter(Boolean).join(' · ') || g.id;
    }
    return groups;
  }

  function markRadio(row, source) {
    // Leave _stat > div (used by LuCI for status and restart) untouched.
    const cell = row.querySelector('[data-name="_stat"]');
    const old = cell?.querySelector('.aw-radio-source');
    if (!source) old?.remove();
    else if (old) {
      if (old.textContent !== source) old.textContent = source;
    }
    else cell?.append(part('span', 'aw-radio-source', source));
  }

  async function showPanels(groups, rows, revision) {
    const table = rows.get(groups[0]?.id)?.closest('table');
    if (!table?.isConnected || !L.hasViewPermission) return;
    const [uci, ui] = await Promise.all([L.require('uci'), L.require('ui')]);
    await uci.load('travelmate');
    const config = uci.get('travelmate', 'global');
    if (config?.trm_enabled !== '1' || !config.trm_iface || config.trm_radio) return;
    const ctx = { uci, ui, groups, local: new Set() };
    const covered = new Set();
    for (const group of groups) {
      const { id, radio, nets } = group;
      if (!rows.has(id)) return;
      covered.add(rows.get(id));
      for (const net of nets) {
        const sid = net.getName();
        const n = uci.get('wireless', sid);
        const row = rows.get(sid);
        if (!n || !row || row.querySelector('[data-name="_stat"] a')) return;
        covered.add(row);
        const enabled = n.disabled !== '1' && radio.get('disabled') !== '1';
        // Travelmate can change the live STA without reloading this page.
        const mac = net.ubus('net', 'iwinfo', 'bssid');
        const active = !!(net.isUp() && mac && mac !== '00:00:00:00:00:00');
        if (n.mode === 'sta' && n.network === config.trm_iface) {
          if (!profile(uci, n) && (enabled || active)) return;
          group.stations.push(n);
          if (profile(uci, n)?.enabled === '1' && (!group.selected || active)) group.selected = n;
          group.connected ||= active;
        } else if (n.mode === 'ap') {
          const edit = row.querySelector('.cbi-section-actions button.cbi-button-action');
          if (!edit) return;
          if (active) ctx.local.add(mac.toLowerCase());
          group.aps.push({ id: sid, ssid: n.ssid, enabled, active, edit, net });
        } else return;
      }
      group.generation = rows.get(id).querySelector('.aw-radio-generation')?.textContent;
    }
    // Keep every STA in ctx for Travelmate's handoff decisions. A device with
    // no AP or configured band has only native controls, never a guessed AP.
    const panels = groups.filter(g => g.ghz && g.aps.length);
    if (!panels.length || !table.isConnected || applying || revision !== refreshId) return;
    if (Array.from(table.querySelectorAll('tr[data-sid]')).some(row => !covered.has(row))) return;
    const old = table.previousElementSibling;
    const board = part('div', 'aw-wifi-board');
    board.airworkTable = table;
    for (const group of panels) {
      const block = part('section', 'aw-wifi-band');
      const heading = part('div', 'aw-wifi-heading');
      heading.append(part('strong', '', group.label));
      if (group.generation) heading.append(part('span', 'aw-radio-generation', group.generation));
      block.append(heading, wifiPane(ctx, group, true));
      for (const ap of group.aps) block.append(wifiPane(ctx, group, false, ap));
      board.append(block);
    }
    if (panels.length !== groups.length || groups.some(g => g.usb)) {
      board.append(part('p', 'aw-wifi-native', tr('在下方设备列表中扫描网络、添加热点或修改无线设置。',
        'Scan, add hotspots or edit wireless settings in the device list below.')));
    } else {
      board.classList.add('can-fold');
      const advanced = button('', () => {
        board.classList.toggle('is-advanced');
        update();
      });
      function update() {
        const open = board.classList.contains('is-advanced');
        advanced.textContent = open ? tr('收起高级设置', 'Hide advanced settings') : tr('高级设置', 'Advanced settings');
        advanced.setAttribute('aria-expanded', String(open));
      }
      board.classList.toggle('is-advanced', old?.classList.contains('is-advanced') || false);
      update();
      board.append(advanced);
    }
    if (old?.classList.contains('aw-wifi-board')) {
      // aria-busy on a share action alone must not cause the clicked button
      // to be detached while the selected AP is being checked.
      if (old.airworkTable === table && (old.isEqualNode(board) || old.querySelector('.aw-wifi-share[aria-busy]'))) return old;
      old.replaceWith(board);
    } else table.before(board);
    return board;
  }

  function labelRates() {
    const table = view.querySelector('#wifi_assoclist_table');
    if (!table) return;
    for (const pair of table.querySelectorAll('td:nth-child(5) > span:not(.aw-radio-rates)')) {
      const [rx, br, tx] = pair.children;
      if (rx?.tagName !== 'SPAN' || br?.tagName !== 'BR' || tx?.tagName !== 'SPAN') continue;
      pair.classList.add('aw-radio-rates');
      rx.prepend(part('b', '', zh ? '路由器接收 ' : 'Router RX '));
      tx.prepend(part('b', '', zh ? '路由器发送 ' : 'Router TX '));
    }
  }

  async function enhance(revision) {
    labelRates();
    const nodes = view.querySelectorAll('tr[data-sid] [data-name="_stat"]:not([restart])');
    if (!nodes.length || !window.L?.require) return;
    const rows = new Map();
    for (const node of nodes) {
      const row = node.closest('tr[data-sid]');
      rows.set(row.dataset.sid, row);
    }
    const [network, rpc] = await Promise.all([L.require('network'), L.require('rpc')]);
    const info = rpc.declare({ object: 'iwinfo', method: 'info', params: ['device'], expect: { '': {} } });
    const groups = radioGroups(await network.getWifiDevices());
    if (revision !== refreshId) return;
    await Promise.all(groups.map(async group => {
      const { radio, id } = group;
      const row = rows.get(id);
      if (!row) return;
      markRadio(row, group.source);
      const nets = await radio.getWifiNetworks();
      if (revision !== refreshId) return;
      group.nets = nets;
      for (const net of nets) {
        const link = rows.get(net.getName());
        if (link?.isConnected) {
          showNetwork(link, net, radio);
          syncShare(link, group, net);
        }
      }
      const node = row.querySelector('[data-name="_stat"]:not([restart]) > div');
      if (!node) return;
      if (!radio.isUp() || node.querySelector('em')) {
        const configured = group.ghz;
        const name = node.querySelector('big strong');
        if (configured && name) name.textContent = configured + ' GHz Wi-Fi';
        row.classList.toggle('aw-band-row', Boolean(configured && name));
        modes.delete(id);
        return;
      }
      const freq = +radio.ubus('dev', 'iwinfo', 'frequency');
      const channel = +radio.ubus('dev', 'iwinfo', 'channel');
      if (!band(freq) || !channel) return;
      const mode = await readMode(radio, nets, freq, channel, info);
      if (revision !== refreshId) return;
      showRadio(node, id, freq, channel, mode || decode(radio.ubus('dev', 'config', 'htmode')), !mode);
    }));
    if (revision === refreshId) return showPanels(groups, rows, revision);
  }

  // An Overview link may present a choice, never disclose a key. Reuse the
  // local AP controls so this also works without Travelmate.
  const shareSources = () => Array.from(view.querySelectorAll('tr[data-sid] .aw-wifi-share'));
  function hotspotChoices() {
    const old = view.querySelector('#aw-hotspots');
    if (window.location?.hash !== '#aw-hotspots') {
      old?.remove();
      return;
    }
    const sources = shareSources();
    const ids = JSON.stringify(sources.map(btn => btn.airworkId));
    if (old?.airworkIds === ids) return;
    const section = part('section', 'aw-hotspots');
    section.id = 'aw-hotspots';
    section.airworkIds = ids;
    section.tabIndex = -1;
    section.append(part('h3', '', tr('选择要分享的热点', 'Choose a hotspot to share')));
    if (!sources.length) section.append(part('p', '', window.L?.hasViewPermission?.() === true
      ? tr('暂无可分享的本机热点。', 'No local hotspots available to share.')
      : tr('分享热点需要无线配置权限。', 'Wireless configuration access is required.')));
    for (const source of sources) {
      const row = part('div', 'aw-hotspot-option');
      const info = part('div', '');
      info.append(part('strong', '', source.airworkSSID), part('span', '', source.airworkBand));
      const id = source.airworkId;
      const action = button(tr('分享', 'Share'), () => {
        // LuCI may repaint the row while the user chooses a band.
        const live = shareSources().find(btn => btn.airworkId === id);
        if (live) live.click();
        else hotspotChoices();
      });
      action.setAttribute('aria-label', source.getAttribute('aria-label'));
      action.setAttribute('aria-haspopup', 'dialog');
      row.append(info, action);
      section.append(row);
    }
    if (old) old.replaceWith(section);
    else {
      view.prepend(section);
      section.focus({ preventScroll: true });
      section.scrollIntoView({ block: 'center' });
    }
  }

  let refreshId = 0;
  async function refresh() {
    // A previous poll may finish after a USB hotplug or Travelmate failure.
    // Only the newest successful render may keep a board over the native UI.
    const revision = ++refreshId;
    const current = await enhance(revision).catch(() => null);
    if (revision !== refreshId) return;
    for (const board of view.querySelectorAll('.aw-wifi-board'))
      if (board !== current) board.remove();
    if (window.location?.hash === '#aw-hotspots') hotspotChoices();
  }
  if (window.location) window.addEventListener('hashchange', hotspotChoices);
  const topology = 'tr[data-sid]';
  const matches = '[data-name="_stat"] big, [data-name="_stat"] > div, #wifi_assoclist_table tr';
  const contains = (nodes, selector) => Array.from(nodes).some(el =>
    el.nodeType === 1 && (el.matches(selector) || el.querySelector(selector)));
  new MutationObserver(records => {
    const changed = records.some(r => contains(r.addedNodes, topology) || contains(r.removedNodes, topology));
    if (changed) {
      // Release old button references and expose new rows before async reads.
      for (const board of view.querySelectorAll('.aw-wifi-board')) board.remove();
    }
    if (changed || records.some(r => contains(r.addedNodes, matches))) refresh();
  }).observe(view, { childList: true, subtree: true });
  refresh();
})();
