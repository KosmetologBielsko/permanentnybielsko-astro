;(() => {
  function init() {
    const hub=document.querySelector('[data-guide-hub]');
    if (!hub) return;
    const find=selector=>hub.querySelector(selector);
    const topics=[...hub.querySelectorAll('.gf-topic')];
    const current=find('.gf-choice');
    // Without JS these are ordinary links to the same articles.
    for(const topic of topics) {
      topic.setAttribute('role','button');
      topic.setAttribute('aria-controls',current.id);
      topic.setAttribute('aria-pressed',String(topic.dataset.p==='0'));
      topic.addEventListener('keydown',e=>{
        if(e.key===' '){e.preventDefault();topic.click()}
      });
      topic.addEventListener('click',e=>{
        if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
        e.preventDefault();
        const previous=find('.gf-topic[data-p="0"]');
        if(topic===previous) return;
        previous.dataset.p=topic.dataset.p;
        topic.dataset.p='0';
        previous.setAttribute('aria-pressed','false');
        topic.setAttribute('aria-pressed','true');
        current.querySelector('.gf-meta span').textContent=topic.textContent.trim();
        current.querySelector('.gf-meta span+span').textContent=topic.dataset.gfTime;
        current.querySelector('h3').textContent=topic.dataset.gfTitle;
        current.querySelector('p').textContent=topic.dataset.gfText;
        current.querySelector('a').href=topic.href;
      });
    }
    const select=find('#gf-filter');
    if (!hub.dataset.hubReady || !select) return;
    const buttons=[...hub.querySelectorAll('[data-hub-filter]')];
    const heading=find('#hub-library-title');
    const input=find('#hub-search-input');
    function sync(){
      const active=buttons.find(btn=>btn.getAttribute('aria-pressed')==='true');
      select.value=active?.dataset.hubFilter || 'all';
      if(select.value==='all'&&!input.value.trim()) heading.textContent=heading.dataset.gfLabel;
    }
    select.addEventListener('change',()=>buttons.find(btn=>btn.dataset.hubFilter===select.value)?.click());
    // The existing module reorders the list on search, reset and hash navigation.
    new MutationObserver(sync).observe(find('#hub-entries'),{childList:true});
    find('.hub-filter-area').hidden=true;
    find('.gf-select').hidden=false;
    sync();
    // A native hash change can reorder the whole collection while the browser
    // is still navigating to a fragment. Align it after that render finishes.
    function alignFragment(){
      if(!['#hub-search-input','#biblioteka-pmu','#tematy'].includes(location.hash)) return;
      const target=find(location.hash);
      if(target) requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
    }
    window.addEventListener('hashchange',alignFragment);
    alignFragment();
  }
  if(document.readyState==='complete') init();
  else document.addEventListener('DOMContentLoaded',init,{once:true});
})();
