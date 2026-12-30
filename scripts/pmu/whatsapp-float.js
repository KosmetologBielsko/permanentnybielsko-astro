(() => {
  const button = document.querySelector('a.bh-wa-float');
  if (!button) return;
  button.addEventListener('animationend', event => {
    if (event.animationName === 'bh-wa-pulse') button.classList.add('bh-wa-settled');
  });
  const inline = document.querySelector('main .bh-whatsapp');
  const source = document.querySelector('#pytania .askmore') || inline;
  const guide = document.querySelector('[data-guide-wa]');
  const regional = document.querySelector('main .bh-cover');
  const topics = button.dataset.areas && JSON.parse(button.dataset.areas);

  // Update the preset without reading any visitor-entered text.
  if (source || (regional && topics)) {
    const sync = () => {
      const url = source ? source.href : topics[regional.dataset.area] || topics.default;
      button.href = url;
      if (guide) guide.href = url;
    };
    sync();
    new MutationObserver(sync).observe(source || regional, {
      attributes: true, attributeFilter: [source ? 'href' : 'data-area']
    });
  }

  if (!('IntersectionObserver' in window)) return;
  // Avoid a second shortcut inside the hero and keep footer controls clear.
  const hero = inline?.closest('.bh-cover, .pmu-contact-copy');
  const legal = document.querySelector('.bph-footer-bottom');
  const blockers = [hero, legal, guide, document.querySelector('#pytania .askmore')].filter(Boolean);
  const visible = new Set();
  const update = entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    }
    button.hidden = visible.size > 0;
  };
  const observer = new IntersectionObserver(update);
  for (const item of blockers) observer.observe(item);

  // The regional switcher, price amounts and booking controls must stay usable.
  // Limit observation to the corner occupied by the button, without scroll events.
  const protectedItems = document.querySelectorAll(
    'main .bh-tail, main .frame-tail, main .pmu-price-overview-amount, main .vp-jumps, ' +
    'main .removal-hero-lead, main .pmu-service17-hero-price, main a[href^="tel:"], main a[href*="booksy.com/"], main .pmu-landing-primary'
  );
  if (protectedItems.length) {
    let corner;
    const watchCorner = () => {
      corner?.disconnect();
      const style = getComputedStyle(button);
      const size = parseFloat(style.getPropertyValue('--wa-size'));
      const top = Math.min(0, size + parseFloat(style.bottom) + 2 - document.documentElement.clientHeight);
      const left = Math.min(0, size + parseFloat(style.right) + 2 - document.documentElement.clientWidth);
      corner = new IntersectionObserver(update, {rootMargin: top + 'px 0px 0px ' + left + 'px'});
      for (const item of protectedItems) corner.observe(item);
    };
    watchCorner();
    window.addEventListener('resize', watchCorner);
  }
})();
