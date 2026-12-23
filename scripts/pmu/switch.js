(() => {
  const box = document.querySelector('.bph-languages');
  if (!box) return;
  // Keep the full set of language links reachable in the menu on narrow phones.
  const search = box.parentElement.querySelector('.pmu-search-open');
  const close = document.querySelector('#bph-mobile-menu [data-menu-close]');
  if (search && close) {
    const phone = window.matchMedia('(max-width:480px)');
    const placeLanguages = () => {
      box.open = false;
      const anchor = phone.matches ? close : search;
      if (box.nextElementSibling !== anchor) anchor.before(box);
    };
    placeLanguages();
    phone.addEventListener('change', placeLanguages);
  }
  const toggle = box.querySelector('summary');
  const links = [...box.querySelectorAll('a[hreflang]')];
  const lang = box.dataset.lang;
  const current = links.find(a => a.hreflang === lang);
  const labels = { pl: 'Wybierz język', en: 'Choose language', cs: 'Vyberte jazyk' };
  toggle.setAttribute('aria-label', lang.toUpperCase() + ' — ' + labels[lang]);
  current?.setAttribute('aria-current', 'page');
  const outside = e => { if (box.open && !box.contains(e.target)) box.open = false; };
  document.addEventListener('pointerdown', outside);
  document.addEventListener('focusin', outside);
  window.addEventListener('pagehide', () => { box.open = false; });
  box.addEventListener('toggle', () => {
    if (box.open) {
      const services = document.querySelector('[data-services-menu]');
      if (services) services.open = false;
      current?.focus({ preventScroll: true });
    }
  });
  box.addEventListener('keydown', e => {
    if (e.key === 'Escape' && box.open) {
      e.preventDefault();
      box.open = false;
      toggle.focus({ preventScroll: true });
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!box.open) { box.open = true; return; }
      const i = links.indexOf(document.activeElement);
      links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus();
    }
  });
})();
