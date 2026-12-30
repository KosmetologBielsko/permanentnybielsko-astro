(() => {
 const field = document.getElementById('bh-origin');
 if (!field) return;
 const wrapper = field.closest('.bh-route');
 const output = wrapper.querySelector('output');
 const link = wrapper.querySelector('[data-map]');
 const block = wrapper.closest('.bh-block');
 const plans = new Map(Array.from(block.querySelectorAll('a[data-city-link="list"]'), a=>[a.textContent.trim(),a]));
 const contact = block.classList.contains('bh-contact');
 const czechPlans = new Map(Array.from(block.querySelectorAll('a[data-cz-plan]'), a=>[a.dataset.czPlan,a]));
 const plan = document.createElement('a');
 plan.className = 'bh-button';
 const update = () => {
  const town = field.value;
  const {estimate,province='śląskie',czOrigin} = field.selectedOptions[0].dataset;
  const reg = ['Janów','Olsztyn'].includes(town) ? ', powiat częstochowski' : '';
  const params = new URL(link.dataset.map);
  if(czOrigin) params.searchParams.set('origin',town + ', Česko');
  else if(town !== 'Bielsko-Biała') params.searchParams.set('origin',town + reg + ', województwo ' + province + ', Polska');
  output.textContent = estimate;
  link.href = params.href;
  const czechPlan = czechPlans.get(czOrigin);
  if(czechPlan){
   plan.removeAttribute('data-city-link');
   plan.dataset.analyticsCta = czechPlan.dataset.analyticsCta;
   plan.href = czechPlan.pathname + '#dojazd';
   plan.textContent = 'Cena a čas návštěvy · ' + town;
   link.before(plan);
   return;
  }
  plan.removeAttribute('data-analytics-cta');
  plan.dataset.cityLink = 'plan';
  const city = plans.get(town);
  if (!city) {
   plan.remove();
   return;
  }
  plan.href = city.href + (contact ? '#dojazd' : '');
  plan.textContent = (contact ? 'Dojazd i czas wizyty ' : 'Zaplanuj wizytę ') + city.dataset.origin + ' →';
  link.before(plan);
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
