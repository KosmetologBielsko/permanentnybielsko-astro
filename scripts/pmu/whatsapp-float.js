(() => {
  const button = document.querySelector('a.bh-wa-float');
  const inline = document.querySelector('main .bh-whatsapp');
  const hero = inline?.closest('.bh-cover, .pmu-contact-copy');
  const legal = document.querySelector('#stopka .bph-footer-bottom');
  if (!button || !inline || !hero || !('IntersectionObserver' in window)) return;

  // The FAQ topic can change while the hero is off screen.
  const source = document.querySelector('#pytania .askmore') || inline;
  const sync = () => { button.href = source.href; };
  sync();
  new MutationObserver(sync).observe(source, { attributes: true, attributeFilter: ['href'] });

  let pastHero = false;
  let atEnd = Boolean(legal);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === hero) {
        pastHero = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
      } else {
        atEnd = entry.isIntersecting;
      }
    }
    button.hidden = !pastHero || atEnd;
  });
  observer.observe(hero);
  if (legal) observer.observe(legal);
})();
