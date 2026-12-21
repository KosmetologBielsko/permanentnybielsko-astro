(() => {
  const panel = document.querySelector('[data-visit-contact]');
  const notice = document.querySelector('[data-cookie-consent]');
  if (!panel || !notice || !window.ResizeObserver) return;
  const sync = () => panel.style.setProperty('--cta-bottom', Math.ceil(notice.getBoundingClientRect().height) + 'px');
  new ResizeObserver(sync).observe(notice, {box:'border-box'});
  sync();
})();
