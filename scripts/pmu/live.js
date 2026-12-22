;(() => {
  // The Astro build localises the HTML. Only handle text recreated by page scripts.
  const lang = document.documentElement.lang.split('-')[0];
  if (lang !== 'en' && lang !== 'cs') return;
  const t = (en, cs) => lang === 'cs' ? cs : en;
  const find = selector => document.querySelector(selector);
  const localPath = path => {
    if (!path || !/^\/(?!\/|(?:en|cs)\/)/.test(path)) return path;
    return '/' + lang + (path === '/szkolenia/' ? '/szkolenie-makijaz-permanentny/' : path);
  };

  // The original controls assign textContent. Editing a single text node's
  // data does not trigger a childList observer and preserves event listeners.
  const watchText = (element, translate) => {
    if (!element) return;
    const update = () => {
      const node = element.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE || node.nextSibling) return;
      const label = translate(node.data);
      if (label && label !== node.data) node.data = label;
    };
    new MutationObserver(update).observe(element, { childList: true });
    update();
  };

  const menu = find('[data-menu-button]');
  if (menu) {
    const update = () => menu.setAttribute('aria-label',
      menu.getAttribute('aria-expanded') === 'true'
        ? t('Close menu', 'Zavřít menu') : t('Open menu', 'Otevřít menu'));
    new MutationObserver(update).observe(menu, { attributes: true, attributeFilter: ['aria-expanded'] });
    update();
  }

  // This lightbox is created by a separate Astro module at startup.
  const festival = () => {
    const dialog = find('dialog.indonesia-lightbox');
    if (!dialog) return;
    dialog.setAttribute('aria-label', t('Photo from PMU Indonesia Festival', 'Fotografie z PMU Indonesia Festival'));
    const close = dialog.querySelector('button');
    if (close) close.textContent = t('Close ×', 'Zavřít ×');
  };
  if (document.readyState === 'loading' || document.readyState === 'interactive') {
    document.addEventListener('DOMContentLoaded', festival, { once: true });
  }
  festival();

  const gallery = find('[data-pmu-gallery-dialog]');
  if (gallery) {
    // Preserve the gallery's original mediaLabel analytics keys.
    const categories = new Map([
      ['Silky · włos maszynowy', t('Silky · machine hair strokes', 'Silky · strojkové vláskování')],
      ['Silky — włos maszynowy', t('Silky — machine hair strokes', 'Silky — strojkové vláskování')],
      ['Brwi · metoda cienia', t('Brows · shading', 'Obočí · stínování')],
      ['Brwi metodą cienia', t('Powder brows', 'Pudrové obočí')],
      ['Kreski permanentne', t('Permanent eyeliner', 'Permanentní oční linky')],
      ['Makijaż permanentny ust', t('Permanent lip makeup', 'Permanentní make-up rtů')],
      ['Oczy · kreski', t('Eyes · eyeliner', 'Oči · linky')],
      ['Szkolenia', t('Training', 'Kurzy')],
      ['Usta', t('Lips', 'Rty')],
      ['Wideo', t('Video', 'Video')]
    ]);
    const links = new Map([
      ['Poznaj brwi Silky', t('Discover Silky brows', 'Poznejte obočí Silky')],
      ['Poznaj metodę cienia', t('Explore brow shading', 'Více o stínování')],
      ['Więcej realizacji Silky', t('More Silky brows', 'Další ukázky obočí Silky')],
      ['Więcej realizacji metodą cienia', t('More shaded brows', 'Další ukázky stínování')],
      ['Więcej zdjęć kresek w galerii', t('More eyeliner photos', 'Další fotografie linek')],
      ['Więcej zdjęć ust w galerii', t('More lip photos', 'Další fotografie rtů')],
      ['Zobacz ofertę PMU', t('Explore PMU treatments', 'Nabídka PMU')],
      ['Zobacz ofertę kresek', t('Explore eyeliner styles', 'Nabídka linek')],
      ['Zobacz ofertę ust', t('Explore lip treatments', 'Ošetření rtů')],
      ['Zobacz szkolenia', t('View courses', 'Zobrazit kurzy')],
      ['Zobacz wszystkie prace', t('See all examples', 'Všechny ukázky')],
      ['Zobacz wszystkie realizacje kresek', t('See all eyeliner photos', 'Všechny fotografie linek')],
      ['Zobacz wszystkie realizacje ust', t('See all lip photos', 'Všechny fotografie rtů')]
    ]);
    for (const section of document.querySelectorAll('[data-pmu-gallery-section]')) {
      const data = section.dataset;
      if (links.has(data.serviceLabel)) data.serviceLabel = links.get(data.serviceLabel);
      if (data.serviceHref) data.serviceHref = localPath(data.serviceHref);
    }
    const title = gallery.querySelector('[data-pmu-dialog-title]');
    if (title) watchText(title, text => categories.get(text));
    else watchText(gallery.querySelector('[data-pmu-dialog-counter]'), text => {
      const split = text.lastIndexOf(' · ');
      const label = categories.get(text.slice(0, split));
      return label && label + text.slice(split);
    });
    watchText(gallery.querySelector('[data-pmu-dialog-original]'), text => {
      if (text === 'Otwórz pełne zdjęcie ↗') return t('Open full photo ↗', 'Otevřít celou fotografii ↗');
      if (text === 'Otwórz pełny film ↗') return t('Open full video ↗', 'Otevřít celé video ↗');
    });
  }

  const lead = find('[data-pmu-lead-form]');
  if (lead) {
    const labels = new Map([
      ['Wysyłanie...', t('Sending…', 'Odesílání…')],
      ['Wysyłamy zapytanie...', t('Sending your enquiry…', 'Odesíláme váš dotaz…')],
      ['Wyślij formularz PMU', t('Send PMU form', 'Odeslat formulář PMU')],
      ['Dziękujemy. Formularz został wysłany. Gabinet skontaktuje się w sprawie kwalifikacji.',
        t('Thank you. Your form has been sent. The studio will contact you about your assessment.',
          'Děkujeme. Formulář byl odeslán. Salon vás bude kontaktovat ohledně posouzení vhodnosti ošetření.')],
      ['Nie udało się wysłać formularza.', t('We couldn’t send your form.', 'Formulář se nepodařilo odeslat.')],
      ['Nie udało się wysłać zapytania. Prosimy zadzwonić do gabinetu.',
        t('We couldn’t send your enquiry. Please call the studio.', 'Dotaz se nepodařilo odeslat. Zavolejte prosím do salonu.')],
      ['Failed to fetch', t('Connection failed. Please try again or call the studio.', 'Připojení se nezdařilo. Zkuste to znovu nebo zavolejte do salonu.')]
    ]);
    watchText(lead.querySelector('button[type="submit"]'), key => labels.get(key));
    watchText(lead.querySelector('[data-pmu-lead-status]'), key => labels.get(key));
  }

  const messages = find('[data-pmu-assistant] [data-messages]');
  if (!messages) return;
  const actions = new Map([
    ['Zobacz brwi permanentne', t('Explore permanent brows', 'Permanentní make-up obočí')],
    ['Zobacz usta permanentne', t('Explore permanent lip makeup', 'Permanentní make-up rtů')],
    ['Zobacz kreski permanentne', t('Explore permanent eyeliner', 'Permanentní oční linky')],
    ['Zobacz usuwanie PMU', t('Explore PMU removal', 'Odstranění PMU')],
    ['Zobacz cennik', t('See prices', 'Zobrazit ceník')],
    ['Zobacz galerię', t('View gallery', 'Zobrazit galerii')],
    ['Kontakt z gabinetem', t('Contact the studio', 'Kontaktovat salon')],
    ['Zobacz szkolenia', t('View courses', 'Zobrazit kurzy')]
  ]);
  // Only localise controls and the application's exact built-in status messages.
  // Never rewrite a visitor's input, history, prompts, AI replies or server requests.
  const localiseMessage = item => {
    if (!item.matches?.('.pmu-assistant__message--assistant')) return;
    for (const action of item.querySelectorAll('.pmu-assistant__action')) {
      const label = actions.get(action.textContent);
      if (label) action.textContent = label;
      const href = action.getAttribute('href');
      if (href && href.startsWith('/')) action.setAttribute('href', localPath(href));
    }
    const p = item.querySelector('.pmu-assistant__text > p:only-child');
    if (!p) return;
    if (item.classList.contains('pmu-assistant__message--loading')) {
      p.textContent = t('Writing a reply…', 'Připravuji odpověď…');
    } else if (p.textContent === 'Nie udało mi się przygotować odpowiedzi.') {
      p.textContent = t('I couldn’t prepare a reply.', 'Odpověď se mi nepodařilo připravit.');
    } else if (p.textContent === 'Asystent chwilowo nie może odpowiedzieć. Proszę skorzystać z Booksy albo zadzwonić do gabinetu.') {
      const booking = p.querySelector('[data-assistant-link="booksy"]');
      p.replaceChildren(
        t('The assistant is temporarily unavailable. Please use ', 'Asistent je dočasně nedostupný. Použijte prosím '),
        booking || 'Booksy', t(' or call the studio.', ' nebo zavolejte do salonu.')
      );
    }
  };
  for (const item of messages.children) localiseMessage(item);
  new MutationObserver(changes => {
    for (const change of changes) change.addedNodes.forEach(localiseMessage);
  }).observe(messages, { childList: true });
})();
