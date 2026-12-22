(() => {
  'use strict';
  window.F50UI.mountHotspotShare = (container, before) => {
    if (!container || !window.L?.hasViewPermission?.() || container.querySelector('.f50-share-ap')) return;
    const button = document.createElement('button');
    button.className = (before ? 'f50r-btn' : 'btn') + ' f50-share-ap';
    button.textContent = '二维码分享';
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => window.F50Hotspot.choose(button));
    container.insertBefore(button, before || container.firstChild);
  };
})();
