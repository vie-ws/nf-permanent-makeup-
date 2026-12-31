/* Service details window for the "З чим я працюю" section.
   Texts are edited here. Prices are read from the price table of the same section,
   so they are changed only there. Without this script the cards open the service pages. */
(function(){
  /* [українською, česky] */
  var SERVICES = {
    brows: {
      title: ['Брови', 'Obočí'],
      intro: ['Делікатно підкреслюю природну форму брів. Форму й відтінок підбираємо під риси твого обличчя, без ефекту "намальовано".',
              'Jemně zvýrazňuji přirozený tvar obočí. Tvar i odstín volíme podle rysů tvého obličeje, bez efektu "namalováno".'],
      items: [
        ['Перманентний макіяж брів', 'М\u2019яке заповнення, з яким брови виглядають виразнішими та рівномірними за кольором.',
         'Permanentní make-up obočí', 'Jemné vyplnění, díky kterému obočí působí výrazněji a barevně sjednoceně.'],
        ['Корекція та оновлення', 'Доопрацьовую результат після загоєння або освіжаю колір, який з часом посвітлів.',
         'Korekce a obnova', 'Doladím výsledek po zhojení nebo oživím barvu, která časem zesvětlala.'],
        ['Перекриття невдалого ПМ', 'Виправляю форму чи відтінок попередньої роботи. Чи можливе перекриття, оцінюю на консультації.',
         'Překrytí nepovedeného PM', 'Upravím tvar nebo odstín předchozí práce. Zda je překrytí možné, posoudím na konzultaci.'],
        ['Формування та фарбування', 'Акуратна форма і колір без перманенту.',
         'Tvarování a barvení', 'Upravený tvar a barva bez permanentu.']
      ]
    },
    lips: {
      title: ['Губи', 'Rty'],
      intro: ['Свіжий рівномірний відтінок губ, який виглядає природно й без помади.',
              'Svěží sjednocený odstín rtů, který vypadá přirozeně i bez rtěnky.'],
      items: [
        ['Перманентний макіяж губ', 'Рівномірний колір по всій поверхні губ. Відтінок обираємо разом.',
         'Permanentní make-up rtů', 'Rovnoměrná barva po celé ploše rtů. Odstín vybíráme společně.'],
        ['Натуральна розтушовка', 'М\u2019який перехід кольору без різкого контуру.',
         'Přirozený stín', 'Měkký přechod barvy bez ostré kontury.'],
        ['Корекція кольору і форми', 'Вирівнюю тон губ і візуально врівноважую контур.',
         'Korekce barvy a tvaru', 'Sjednotím tón rtů a opticky vyvážím konturu.']
      ]
    },
    eyes: {
      title: ['Очі', 'Oči'],
      intro: ['Виразний погляд без щоденної підводки: від ледь помітного акценту до чіткої стрілки.',
              'Výrazný pohled bez každodenního líčení: od sotva znatelného akcentu po zřetelnou linku.'],
      items: [
        ['Міжвійковий перманент', 'Пігмент заповнює простір між віями. Вії виглядають густішими, а сам макіяж майже непомітний.',
         'Mezivíčkový permanent', 'Pigment vyplní prostor mezi řasami. Řasy působí hustěji a samotný make-up je téměř neviditelný.'],
        ['Класична стрілка', 'Чітка лінія вздовж росту вій. Довжину й товщину підбираємо під форму очей.',
         'Klasická linka', 'Zřetelná linka podél řas. Délku i tloušťku volíme podle tvaru očí.'],
        ['Стрілка з розтушовкою', 'Лінія з м\u2019яким переходом кольору для ніжнішого ефекту.',
         'Linka s růžkem', 'Linka protažená do jemného růžku pro měkčí efekt.']
      ]
    },
    tattoo: {
      title: ['Тату', 'Tetování'],
      intro: ['Від маленького символу до більшого малюнка. Ескіз, розмір і місце обговорюємо заздалегідь.',
              'Od malého symbolu po větší motiv. Návrh, velikost i umístění probereme předem.'],
      items: [
        ['Міні-тату', 'Невеликі делікатні малюнки, написи та символи.',
         'Mini-tetování', 'Malé jemné motivy, nápisy a symboly.'],
        ['Тату', 'Більші роботи за узгодженим ескізом.',
         'Tetování', 'Větší práce podle odsouhlaseného návrhu.'],
        ['Трихопігментація', 'Дрібні точки пігменту на шкірі голови імітують корені волосся й візуально додають густоти.',
         'Trichopigmentace', 'Drobné body pigmentu v pokožce hlavy napodobují kořínky vlasů a opticky dodávají hustotu.'],
        ['Видалення старого ПМ', 'Працюю з небажаним пігментом попереднього перманенту. План визначаємо на консультації.',
         'Odstranění starého PM', 'Pracuji s nežádoucím pigmentem předchozího permanentu. Postup určíme na konzultaci.']
      ]
    }
  };

  var section = document.getElementById('services');
  if(!section || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  function el(tag, cls, parent){
    var n = document.createElement(tag);
    if(cls) n.className = cls;
    if(parent) parent.appendChild(n);
    return n;
  }
  function both(parent, ua, cz){
    el('span', 'ua', parent).textContent = ua;
    el('span', 'cz', parent).textContent = cz;
    return parent;
  }

  var dialog = el('dialog', 'svc-modal');
  dialog.setAttribute('aria-labelledby', 'svc-modal-title');
  var panel = el('div', 'svc-modal-panel', dialog);
  var closeBtn = el('button', 'svc-modal-close', panel);
  closeBtn.type = 'button';
  closeBtn.innerHTML = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14"/></svg>';
  var scroller = el('div', 'svc-modal-scroll', panel);
  var photo = el('div', 'svc-modal-photo', scroller);
  var body = el('div', 'svc-modal-body', scroller);
  document.body.appendChild(dialog);

  function addPrices(key){
    var box = el('div', 'svc-modal-prices');
    [['ua', 'Україна', 'Ukrajina'], ['cz', 'Чехія', 'Česko']].forEach(function(c){
      var rows = section.querySelectorAll('.price-rows[data-country="' + c[0] + '"] [data-service-price~="' + key + '"]');
      if(!rows.length) return;
      /* the Czech version of the site shows Czech prices only */
      var group = el('div', c[0] === 'ua' ? 'ua' : '', box);
      both(el('p', 'svc-modal-country', group), c[1], c[2]);
      rows.forEach(function(row){
        var line = el('div', 'svc-modal-price', group);
        Array.prototype.forEach.call(row.children, function(n){ line.appendChild(n.cloneNode(true)); });
      });
    });
    if(box.children.length) body.appendChild(box);
  }

  function fill(key, card, href){
    var s = SERVICES[key];
    photo.textContent = '';
    var img = card.querySelector('.service-photo img');
    if(img){
      var copy = el('img', '', photo);
      copy.src = img.src;
      copy.alt = img.alt;
    }
    body.textContent = '';
    var title = both(el('h3', 'svc-modal-title', body), s.title[0], s.title[1]);
    title.id = 'svc-modal-title';
    both(el('p', 'svc-modal-intro', body), s.intro[0], s.intro[1]);
    var list = el('ul', 'svc-modal-list', body);
    s.items.forEach(function(i){
      var li = el('li', '', list);
      both(el('strong', '', li), i[0], i[2]);
      both(el('p', '', li), i[1], i[3]);
    });
    addPrices(key);
    both(el('p', 'svc-modal-note', body), 'Перед процедурою обов\'язкова консультація майстра.', 'Před procedurou je povinná konzultace s mistryní.');
    var actions = el('div', 'svc-modal-actions', body);
    var book = both(el('button', 'btn-gold', actions), 'Записатись', 'Objednat se');
    book.type = 'button';
    book.addEventListener('click', function(){
      close(goToForm);
    });
    var page = both(el('a', 'svc-modal-page', actions), 'Фото робіт →', 'Fotky prací →');
    page.href = href;
  }

  /* Photos that load on the way change the page height, so the position is corrected once the scroll stops */
  function goToForm(){
    var form = document.getElementById('contact'), last = null, tries = 0;
    var timer = setInterval(function(){
      var top = Math.round(form.getBoundingClientRect().top);
      if(top !== last){ last = top; return; }
      if(Math.abs(top) < 60 || ++tries > 2){ stop(); return; }
      last = null;
      form.scrollIntoView();
    }, 150);
    function stop(){
      clearInterval(timer);
      ['wheel', 'touchstart', 'keydown'].forEach(function(n){ window.removeEventListener(n, stop); });
    }
    ['wheel', 'touchstart', 'keydown'].forEach(function(n){ window.addEventListener(n, stop, { passive: true }); });
    form.scrollIntoView();
  }

  var opened = null, closing = 0;

  function open(key, link){
    if(dialog.open) return;
    fill(key, link.closest('.service-card'), link.href);
    closeBtn.setAttribute('aria-label', document.body.classList.contains('lang-cz') ? 'Zavřít' : 'Закрити');
    var root = document.documentElement;
    var bar = window.innerWidth - root.clientWidth;
    opened = { y: window.scrollY, overflow: root.style.overflow, pad: document.body.style.paddingRight, link: link, then: null };
    root.style.overflow = 'hidden';
    if(bar > 0) document.body.style.paddingRight = bar + 'px';
    dialog.showModal();
    closeBtn.focus({ preventScroll: true });
    scroller.scrollTop = 0;
    body.scrollTop = 0;
    dialog.getBoundingClientRect();           /* starts the opening animation */
    dialog.classList.add('is-in');
  }

  function close(then){
    if(!dialog.open || closing) return;
    opened.then = then || null;
    dialog.classList.remove('is-in');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    closing = setTimeout(function(){ dialog.close(); }, calm ? 0 : 280);
  }

  dialog.addEventListener('close', function(){
    clearTimeout(closing);
    closing = 0;
    dialog.classList.remove('is-in');
    if(!opened) return;
    var was = opened;
    opened = null;
    document.documentElement.style.overflow = was.overflow;
    document.body.style.paddingRight = was.pad;
    was.link.focus({ preventScroll: true });
    if(Math.abs(window.scrollY - was.y) > 1) window.scrollTo({ top: was.y, behavior: 'instant' });
    if(was.then) was.then();
  });
  dialog.addEventListener('cancel', function(e){ e.preventDefault(); close(); });
  closeBtn.addEventListener('click', function(){ close(); });

  /* a click counts as "outside" only if it also started outside, so selecting text never closes the window */
  var downOutside = false;
  dialog.addEventListener('pointerdown', function(e){ downOutside = e.target === dialog; });
  dialog.addEventListener('click', function(e){ if(e.target === dialog && downOutside) close(); });
  dialog.addEventListener('touchmove', function(e){ if(!scroller.contains(e.target)) e.preventDefault(); }, { passive: false });

  section.querySelectorAll('.service-card .more-link').forEach(function(link){
    var key = (link.getAttribute('href').match(/(\w+)\.html$/) || [])[1];
    if(!SERVICES[key]) return;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', function(e){
      if(e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;   /* open in a new tab still works */
      e.preventDefault();
      open(key, link);
    });
  });
})();
