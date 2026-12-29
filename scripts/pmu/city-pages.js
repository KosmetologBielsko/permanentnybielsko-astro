(() => {
  const page = document.querySelector('[data-city-page]');
  if (!page) return;
  const plan = page.querySelector('#plan-pmu');
  const controls = plan.querySelector('.city-switch');
  const options = Array.from(plan.querySelectorAll('[data-pick]'));
  const panels = Array.from(plan.querySelectorAll('[data-option]'));
  const more = plan.querySelector('[data-city-cost]');
  function select(key){
    if (!options.some(button => button.dataset.pick === key)) return;
    for (const button of options) button.setAttribute('aria-pressed',String(button.dataset.pick === key));
    for (const panel of panels) panel.hidden = panel.dataset.option !== key;
    const link = new URL(more.href);
    link.searchParams.set('service',key);
    more.href = link.href;
  }
  for(const btn of options) btn.addEventListener('click',()=>select(btn.dataset.pick));
  controls.hidden = false;
  const cover = page.querySelector('.bh-cover');
  const action = cover.querySelector('.bh-effects');
  const initial = options.find(b => b.getAttribute('aria-pressed')==='true').dataset.pick;
  action.addEventListener('click',()=>{
    const area = cover.dataset.area;
    select(area==='brwi'?'silky':area||initial);
  });
})();
