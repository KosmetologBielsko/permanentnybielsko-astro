(() => {
  const panel = document.getElementById('zywiec');
  const origin = document.getElementById('bh-origin');
  if (!panel || !origin) return;
  const checks = [...panel.querySelectorAll('input[type="checkbox"]')];
  const progress = panel.querySelector('output');
  function count() {
    const ready = checks.filter(input => input.checked).length;
    progress.textContent = ready === checks.length
      ? 'Możesz już omówić wszystkie trzy pytania.'
      : 'Przygotowane odpowiedzi · ' + ready + ' z ' + checks.length;
  }
  function show() {
    panel.hidden = origin.value !== 'Żywiec';
    count();
  }
  origin.addEventListener('change', () => {
    show();
    if (!panel.hidden) {
      panel.scrollIntoView({block:'start'});
    } else if (location.hash === '#zywiec') {
      history.replaceState(null, '', location.pathname + location.search + '#dojazd-pmu');
    }
  });
  function checkAnchor() {
    if (location.hash === '#zywiec') {
      origin.value = 'Żywiec';
      origin.dispatchEvent(new Event('change'));
    } else show();
  }
  panel.addEventListener('change', count);
  window.addEventListener('hashchange', checkAnchor);
  window.addEventListener('pageshow', show);
  checkAnchor();
})();
