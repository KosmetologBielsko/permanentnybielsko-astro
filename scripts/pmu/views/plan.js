(() => {
  const panel=document.querySelector('#plan-wizyty.vp');
  if (!panel) return;
  const q=selector=>panel.querySelector(selector);
  const city=q('#vp-city'), service=q('#vp-service'), route=q('[data-vp-route]');
  const image=q('.vp-row img'), terms=q('.vp-terms');
  const params=new URLSearchParams(location.search);
  function preselect(field,key) {
    const value=params.get(key);
    const option=[...field.options].find(o=>o.value===value);
    if(option) option.selected=true;
    field.disabled=false;
  }
  preselect(city,'city');
  preselect(service,'service');

  function update() {
    const from=city.selectedOptions[0].dataset;
    const treatment=service.selectedOptions[0].dataset;
    const link=new URL(route.dataset.vpRoute);
    if (from.origin) link.searchParams.set('origin',from.origin);
    route.href=link.href;
    q('.vp-trip span').textContent=from.destination;
    q('.vp-trip b').textContent=from.estimate;
    if(image.getAttribute('src')!==treatment.img) image.src=treatment.img;
    terms.textContent=service.value==='konsultacja'?terms.dataset.check:terms.dataset.next;
    panel.querySelectorAll('[data-vp-service]').forEach(n=>n.textContent=treatment.title);
    panel.querySelectorAll('[data-vp-price]').forEach(n=>n.textContent=treatment.price);
    panel.querySelectorAll('[data-vp-time]').forEach(n=>n.textContent=treatment.time);
  }
  city.addEventListener('change',update);
  service.addEventListener('change',update);
  window.addEventListener('pageshow',update);
  update();

  // Only an actual outbound Booksy click should trigger the site's analytics.
  const dialog=q('dialog');
  if (typeof dialog.showModal!=='function') return;
  const fallback=q('[data-vp-book]');
  const button=document.createElement('button');
  button.type='button';
  button.className=fallback.className;
  button.textContent=fallback.textContent;
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click',()=>dialog.showModal());
  fallback.replaceWith(button);
  q('.vp-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dialog.close();
  });
})();
