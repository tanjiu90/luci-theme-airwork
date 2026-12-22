/* A read-only summary alongside LuCI's native status includes. */
(function () {
  'use strict';
  async function start() {
    const root = document.getElementById('aw-overview');
    if (!root || !root.hidden) return;
    const [net, rpc, poll] = await Promise.all(['network', 'rpc', 'poll'].map(name => L.require(name)));
    const info = rpc.declare({ object: 'system', method: 'info' });
    const stats = rpc.declare({ object: 'luci', method: 'getRealtimeStats', params: ['mode', 'device'], expect: { result: [] } });
    const t = (zh, en) => /^zh/i.test(document.documentElement.lang) ? zh : en;
    const read = fn => Promise.resolve().then(fn).catch(() => null);
    const link = root.dataset;
    function add(parent, tag, cls, text, href) {
      const el = document.createElement(href ? 'a' : tag);
      el.className = cls;
      if (text != null) el.textContent = text;
      if (href) el.href = href;
      parent.appendChild(el);
      return el;
    }
    function panel(name, title, href, action) {
      const box = add(root, 'section', 'awo-' + name);
      const bar = add(box, 'div', 'awo-bar');
      add(bar, 'strong', '', title);
      if (href) add(bar, 'a', '', action + ' ›', href);
      return box;
    }
    const route = panel('route', t('上网路径', 'Network path'), link.diagnostics, t('网络诊断', 'Diagnostics'));
    const path = add(route, 'div', 'awo-path');
    function symbol(item, d) {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      const stroke = document.createElementNS(icon.namespaceURI, 'path');
      stroke.setAttribute('d', d);
      icon.appendChild(stroke);
      item.appendChild(icon);
    }
    function hop(href, d) {
      const item = add(path, 'div', 'awo-hop', null, href);
      symbol(item, d);
      const copy = add(item, 'div', '');
      const label = add(copy, 'b', ''), detail = add(copy, 'span', '');
      return (a, b, target = href) => {
        label.textContent = a;
        detail.textContent = b;
        if (target) item.href = target;
        else if (href) item.removeAttribute('href');
      };
    }
    const wan = hop(link.network || link.wifi, 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0h20M12 2Q3 12 12 22Q21 12 12 2Z');
    const router = hop(link.system, 'M2 12h20v9H2zM5 12V3m14 9V3M6 17h1m3 0h1m3 0h1');
    const access = hop(link.wifi, 'M2 9Q12 0 22 9M5 13Q12 6 19 13M8 17Q12 13 16 17M12 20v.3');
    if (link.wifi) {
      const share = add(path, 'button', 'awo-share');
      share.type = 'button';
      share.setAttribute('aria-haspopup', 'dialog');
      share.setAttribute('aria-label', t('分享热点二维码', 'Share Wi-Fi QR code'));
      share.onclick = () => window.AirworkHotspot ? window.AirworkHotspot.choose(share)
        : location.assign(link.wifi + '#aw-hotspots');
      symbol(share, 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 14v3M17 21h4');
      add(share, 'b', '', t('热点分享', 'Share Wi-Fi'));
    }
    router(document.querySelector('.aw-brand-name')?.textContent || t('路由器', 'Router'),
      document.querySelector('.aw-brand-cap')?.textContent || 'OpenWrt');
    const traffic = panel('traffic', t('网络流量', 'Network traffic'), link.bandwidth, t('实时图表', 'Live graphs'));
    const rates = add(traffic, 'div', 'awo-rates');
    const rate = [t('↓ 下载', '↓ Download'), t('↑ 上传', '↑ Upload')].map(title => {
      const box = add(rates, 'div', 'awo-rate');
      add(box, 'span', '', title);
      const value = add(box, 'b', '');
      add(box, 'span', '', ' Mbps');
      return value;
    });
    const graph = add(traffic, 'div', 'awo-graph');
    const caption = add(traffic, 'span', 'awo-caption');
    const system = panel('system', t('系统状态', 'System status'), link.system, t('管理', 'Manage'));
    const details = add(system, 'div', '');
    function showSystem(data) {
      details.replaceChildren();
      const row = (name, value) => {
        const line = add(details, 'div', 'awo-row');
        add(line, 'div', '', name);
        add(line, 'span', '', value);
      };
      const meter = (name, used, total, unit) => {
        if (!(used >= 0 && total > 0 && used <= total)) return;
        row(name, Math.round(used / unit) + ' / ' + Math.round(total / unit) + ' MiB');
        add(details, 'div', 'awo-track').appendChild(document.createElement('i')).style.width = (100 * used / total) + '%';
      };
      const { load, memory, root: disk, uptime } = data || {};
      row(t('平均负载（1 分钟）', 'Load average (1 min)'), Number.isFinite(load?.[0]) ? (load[0] / 65536).toFixed(2) : '—');
      if (memory) meter(t('已用内存', 'Used RAM'), memory.total - memory.free, memory.total, 1048576);
      if (disk) meter(t('存储空间', 'Storage'), disk.used, disk.total, 1024);
      row(t('已运行', 'Uptime'), Number.isFinite(uptime) ? (uptime >= 86400 ? Math.floor(uptime / 86400) + t(' 天 ', 'd ') : '') +
        (Math.floor(uptime / 3600) % 24) + t(' 小时 ', 'h ') + (Math.floor(uptime / 60) % 60) + t(' 分钟', 'm') : '—');
    }
    function plot(rows, device, routeNetLabel) {
      const points = [];
      // luci-bwc can retain old counters while the collector is idle.
      const latest = Array.isArray(rows) ? rows.at(-1)?.[0] : null;
      for (const r of (Array.isArray(rows) ? rows.slice(-61) : [])) {
        const prev = points.at(-1)?.raw;
        if (![0, 1, 3].every(i => Number.isFinite(r?.[i])) || latest - r[0] > 60) { points.length = 0; continue; }
        if (prev && (r[0] <= prev[0] || r[0] - prev[0] > 5 || r[1] < prev[1] || r[3] < prev[3])) points.length = 0;
        const speed = i => (r[i] - prev[i]) * 8e-6 / (r[0] - prev[0]);
        points.push({ raw:r, values:points.length ? [speed(1), speed(3)] : [] });
      }
      const first = points.shift(), last = points.at(-1);
      graph.replaceChildren();
      rate.forEach((el, i) => { el.textContent = last ? last.values[i].toFixed(2) : '—'; });
      const source = routeNetLabel || device;
      caption.textContent = device ? source + ' · ' + t('等待连续采样', 'Waiting for samples') : t('暂无上网接口', 'No uplink');
      if (!last) return;
      const span = last.raw[0] - first.raw[0];
      caption.textContent = source + t(' · 最近 ', ' · Last ') + span + t(' 秒', ' s');
      const top = Math.max(0.001, ...points.flatMap(p => p.values));
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 600 100');
      svg.setAttribute('preserveAspectRatio', 'none');
      svg.setAttribute('aria-hidden', 'true');
      rate.forEach((_, i) => {
        const line = document.createElementNS(svg.namespaceURI, 'polyline');
        line.setAttribute('points', points.map(p => [600 * (p.raw[0] - first.raw[0]) / span, 98 - 94 * p.values[i] / top].join(',')).join(' '));
        svg.appendChild(line);
      });
      graph.appendChild(svg);
    }
    async function refresh() {
      if (!root.isConnected) { poll.remove(update); return; }
      const [sys, v4, v6, wifi] = await Promise.all([read(info), read(() => net.getWANNetworks()),
        read(() => net.getWAN6Networks()), read(() => net.getWifiNetworks())]);
      if (!sys && !v4 && !v6 && !wifi) { root.hidden = true; return; }
      showSystem(sys);
      const up = list => (list || []).filter(n => n.isUp()).sort((a, b) => a.getMetric() - b.getMetric())[0];
      const routeNet = up(v4) || up(v6);
      const device = routeNet?.getL3Device()?.getName();
      const active = (wifi || []).filter(w => !w.isDisabled() && w.isUp());
      const station = active.find(w => w.getActiveMode() === 'Client' && device && w.getIfname() === device);
      const aps = active.filter(w => w.getActiveMode() === 'Master');
      const freq = Number(station?.getFrequency());
      const band = freq >= 5.925 ? '6 GHz' : freq >= 4.9 ? '5 GHz' : freq >= 2.4 ? '2.4 GHz' : '';
      const routeNetLabel = station ? [t('无线中继', 'Repeater'), band].filter(Boolean).join(' · ') : routeNet?.getName();
      wan(station?.getActiveSSID() || routeNet?.getName() || t('未检测到默认路由', 'No default route'),
        station ? routeNetLabel :
        routeNet ? t('默认路由', 'Default route') : t('上网入口', 'Uplink'),
        station && link.wifi ? link.wifi : link.network || null);
      const label = t('无线热点', 'Hotspots');
      const apText = wifi ? aps.length + t(' 个热点已开启', ' active APs') : t('状态不可用', 'Unavailable');
      if (root.hidden) access(label, apText);
      if (root.hidden || !device) plot(null, device, routeNetLabel);
      root.hidden = false;
      const [rows, lists] = await Promise.all([
        device && link.bandwidth ? read(() => stats('interface', device)) : null,
        link.wifi && aps.length ? read(() => Promise.all(aps.map(w => w.getAssocList()))) : null
      ]);
      plot(rows, device, routeNetLabel);
      const count = lists?.every(Array.isArray)
        ? new Set(lists.flat().filter(s => s.mac).map(s => s.mac.toUpperCase())).size : 0;
      access(count ? count + t(' 台无线设备', ' Wi-Fi clients') : label, apText);
    }
    const update = () => refresh().catch(() => { root.hidden = true; });
    await update();
    poll.add(update);
  }
  const init = () => start().catch(() => {});
  if (window.L?.loaded) init();
  else document.addEventListener('luci-loaded', init, { once: true });
})();
