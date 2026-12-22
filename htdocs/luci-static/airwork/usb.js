/* Discover hardware in the template. Leave editing, validation and apply to LuCI. */
(() => {
  'use strict';
  const root = document.getElementById('aw-usb');
  if (!root) return;
  const body = root.querySelector('.aw-usb-body');
  const onNetwork = document.body.dataset.page === 'admin-network-network';
  const zh = /^zh/i.test(document.documentElement.lang);
  const t = (cn, en) => zh ? cn : en;
  const writable = () => window.L?.hasViewPermission?.() === true;
  const names = value => (value || '').split(' ').filter(Boolean);
  const wired = names(root.dataset.usbNet);
  const radios = names(root.dataset.usbPhys);
  const part = (tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  };
  function link(row, url, text) {
    if (!url) return;
    const el = part('a', text);
    el.href = url + '#aw-usb';
    row.append(el);
  }
  function button(row, text, action) {
    const el = part('button', text);
    el.type = 'button';
    el.addEventListener('click', action);
    row.append(el);
  }
  function row(label, status) {
    const el = document.createElement('div');
    el.append(part('strong', label), part('span', status));
    body.append(el);
    return el;
  }
  // An explicit Add opens LuCI's temporary "_new_" form. Preselect only a
  // choice offered by its device widget. Never touch an existing interface.
  function selectNewDevice(name) {
    if (!window.L?.dom?.findClassInstance || document.querySelector('.modal [id="cbid.network._new_.device"]')) return;
    const stop = () => { observer.disconnect(); clearTimeout(timer); };
    const observer = new MutationObserver(() => {
      const field = document.querySelector('.modal [id="cbid.network._new_.device"]');
      if (!field) return;
      stop();
      if (field.getAttribute('data-changed') === 'true') return;
      const offered = Array.from(field.querySelectorAll('li[data-value]')).some(li => li.dataset.value === name);
      if (offered) window.L.dom.findClassInstance(field)?.setValue?.(name);
    });
    const timer = setTimeout(stop, 3500);
    observer.observe(document.body, { childList: true, subtree: true });
  }
  function openForm(sid, status, name) {
    // Look up the live control at click time. Polling may have replaced a row.
    // The tab label shares data-tab with the pane. Match the controls inside.
    const pane = '#view [data-tab="interface"]';
    const target = sid ? Array.from(document.querySelectorAll(pane + ' tr[data-sid]'))
      .find(tr => tr.dataset.sid === sid)?.querySelector('.cbi-section-actions .cbi-button-edit')
      : document.querySelector(pane + ' .cbi-section-create > .cbi-button-add');
    if (writable() && target && !target.disabled && !target.closest('[inert]')) {
      if (!sid) selectNewDevice(name);
      target.click();
    } else {
      status.textContent = t('请在下方的「接口」中打开配置。', 'Open the editor under Interfaces below.');
    }
  }
  function showAdapter(name, devices) {
    const device = devices?.find(dev => dev.getName() === name);
    const ports = device?.getNetworks?.();
    const bridged = device?.isBridgePort?.();
    const state = !device ? t('接口状态未知', 'Interface status unavailable')
      : device.getCarrier?.() ? t('链路已连接', 'Link up') : t('未确认链路', 'No link confirmed');
    const assigned = bridged ? t('网桥成员', 'Bridge port') :
      ports?.length ? ports.map(net => net.getName()).join(', ') :
      ports ? t('未关联接口', 'No assigned interface') : '';
    const el = row(name, [state, assigned].filter(Boolean).join(' · '));
    if (!onNetwork) {
      link(el, root.dataset.network, t('接口与设备', 'Interfaces'));
    } else if (bridged) {
      el.append(part('small', t('在「设备」中查看网桥端口', 'See bridge ports under Devices')));
    } else if (ports && writable()) {
      const status = el.querySelector('span');
      if (ports.length) {
        for (const net of ports) {
          const sid = net.getName();
          button(el, t('编辑 ', 'Edit ') + sid, () => openForm(sid, status));
        }
      } else {
        button(el, t('添加接口', 'Add interface'), () => openForm(null, status, name));
      }
    }
  }
  function showRadios() {
    const el = row(t('USB 无线网卡', 'USB Wi-Fi'), radios.join(' · '));
    if (onNetwork) {
      link(el, root.dataset.wifi, t('查看无线', 'View Wi-Fi'));
    } else {
      button(el, t('查看无线设备', 'View radios'), () => {
        const board = document.querySelector('#view .aw-wifi-board');
        if (board && !board.classList.contains('is-advanced')) {
          board.querySelector(':scope > .aw-wifi-action')?.click();
        }
        const radio = Array.from(document.querySelectorAll('#view .aw-radio-source'))
          .find(tag => tag.textContent.startsWith('USB'));
        if (radio) {
          el.querySelector('span').textContent = radios.join(' · ');
          radio.closest('tr')?.scrollIntoView({ block: 'center' });
        } else {
          el.querySelector('span').textContent = radios.join(' · ') + t(' · 暂未匹配到无线配置，请刷新页面并检查驱动。',
            ' · No matching radio. Reload and check the driver.');
        }
      });
    }
  }
  let revision = 0;
  async function render() {
    const request = ++revision;
    body.replaceChildren();
    if (!wired.length && !radios.length) {
      const hint = row(t('接入设备', 'Connect a device'),
        t('插入网卡或开启手机 USB 网络共享，刷新页面。仍未显示时请检查 USB 供电和驱动。',
          'Plug in the adapter or enable USB tethering, then reload. If still missing, check power and drivers.'));
      hint.className = 'aw-usb-empty';
      if (!onNetwork) link(hint, root.dataset.network, t('接口与设备', 'Interfaces'));
      return;
    }
    if (radios.length) showRadios();
    if (!wired.length) return;
    const hint = part('p', t('有线网卡或手机 USB 共享上网可在接口中选择对应设备。上游自动分配地址时，选择 DHCP 客户端。',
      'For Ethernet or tethering, select the device in the interface editor. Use DHCP client if the upstream assigns addresses.'));
    let devices;
    try {
      const network = await window.L.require('network');
      devices = await network.getDevices();
    } catch (_) { /* Keep the server inventory and native links available. */ }
    if (request !== revision) return;
    for (const name of wired) showAdapter(name, devices);
    if (writable()) body.append(hint);
  }
  root.addEventListener('toggle', () => { if (root.open) render(); });
  if (window.location.hash === '#aw-usb') root.open = true;
  if (!window.L?.loaded) {
    document.addEventListener('luci-loaded', () => { if (root.open) render(); }, { once: true });
  }
})();
