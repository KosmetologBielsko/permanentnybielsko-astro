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
