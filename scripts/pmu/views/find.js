;(() => {
  function init() {
    const hub=document.querySelector('[data-guide-hub]');
    if (!hub?.dataset.hubReady) return;
    const find=selector=>hub.querySelector(selector);
    const entries=find('#hub-entries');
    const hits=find('#gf-hits');
    const topics=find('.gf-topics');
    if (!hits || !entries || !topics) return;
    const quick=[...topics.querySelectorAll('button')];
    const native=key=>find('[data-hub-filter="'+key+'"]');
    for (const button of quick) {
      button.addEventListener('click',()=>native(button.dataset.gfTopic).click());
    }
    const empty=find('.gf-empty');
    empty.querySelector('button').addEventListener('click',()=>{
      const input=find('#hub-search-input');
      input.value='';
      native('all').click();
      input.focus();
    });
    const recommended=[
      'makijaz-permanentny-ust-tychy-kolor-i-korekta',
      'makijaz-permanentny-slask',
      'brwi-permanentne-czechowice-dziedzice-wloski-czy-cien'
    ];
    function refresh(){
      const selected=find('[data-hub-filter][aria-pressed=true]')?.dataset.hubFilter;
      for (const button of quick) {
        button.setAttribute('aria-pressed',String(selected===button.dataset.gfTopic));
      }
      const shown=[...entries.querySelectorAll('[data-hub-entry]:not([hidden])')];
      const picked=new Set();
      if(selected==='all'&&!find('#hub-search-input').value.trim()){
        for(const slug of recommended){
          const story=shown.find(item=>item.dataset.hubEntry===slug);
          if(story) picked.add(story);
        }
      }
      for(const row of shown) {
        if(picked.size>=3) break;
        picked.add(row);
      }
      const list=document.createDocumentFragment();
      for(const row of picked) {
        const link=document.createElement('a');
        link.href=row.querySelector('a').href;
        const thumbnail=row.querySelector('img')?.cloneNode(false);
        if(thumbnail){
          thumbnail.alt='';
          thumbnail.sizes='64px';
          link.append(thumbnail);
        }
        const title=document.createElement('span');
        title.textContent=row.querySelector('h3')?.textContent || row.dataset.title;
        const arrow=document.createElement('span');
        arrow.textContent='→';
        arrow.setAttribute('aria-hidden','true');
        link.append(title,arrow);
        list.append(link);
      }
      hits.replaceChildren(list);
      hits.hidden=!picked.size;
      empty.hidden=!!picked.size;
      const total=find('[data-hub-status]').textContent.match(/^\D*\d+\D+(\d+)/)?.[1];
      const extra=selected && !quick.some(button=>button.dataset.gfTopic===selected);
      find('.gf-total span').textContent=(total || '')+(extra?' · '+native(selected).dataset.label:'');
      find('.gf-total').hidden=!total;
    }
    // The full list is reordered once per native search, even on a reset.
    new MutationObserver(refresh).observe(entries,{childList:true});
    topics.hidden=false;
    find('.gf-fallback').hidden=true;
    find('.gf-more').hidden=false;
    refresh();
  }
  if(document.readyState==='complete') init();
  else document.addEventListener('DOMContentLoaded',init,{once:true});
})();
