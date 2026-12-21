(() => {
 const field = document.getElementById('bh-origin');
 if (!field) return;
 const wrapper = field.closest('.bh-route');
 const output = wrapper.querySelector('output');
 const link = wrapper.querySelector('[data-map]');
 const update = () => {
  const town = field.value;
  const reg = ['Janów','Olsztyn'].includes(town) ? ', powiat częstochowski' : '';
  const params = new URL(link.dataset.map);
  if(town !== 'Bielsko-Biała') params.searchParams.set('origin',town + reg + ', województwo śląskie, Polska');
  output.textContent = field.selectedOptions[0].dataset.estimate;
  link.href = params.href;
 };
 update();
 field.addEventListener('change',update);
 window.addEventListener('pageshow',update);
})();

// A link in the article should show the directions immediately, including on a fresh page load.
(() => {
 const trip=document.querySelector('.bh-trip');
 if (!trip) return;
 const section=trip.closest('section');
 const openFromLink=()=>{
  if(section.id==='dojazd-pmu' && location.hash==='#dojazd-pmu')trip.open=true;
  const plan=document.getElementById('plan-wizyty');
  if(plan && location.hash==='#plan-wizyty')plan.open=true;
 };
 openFromLink();
 window.addEventListener('hashchange',openFromLink);
 document.querySelectorAll('a[href="#'+section.id+'"]').forEach(a=>a.addEventListener('click',()=>{trip.open=true}));
})();
