var currentPriceCountry = 'ua';

function toggleMenu(){
  var nav = document.getElementById('nav-links');
  var btn = document.getElementById('menu-toggle-btn');
  var isOpen = nav.classList.toggle('open');
  btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  btn.textContent = isOpen ? '✕' : '☰';
}

function closeMenu(){
  var nav = document.getElementById('nav-links');
  var btn = document.getElementById('menu-toggle-btn');
  nav.classList.remove('open');
  btn.setAttribute('aria-expanded', 'false');
  btn.textContent = '☰';
}

function setLang(lang){
  document.body.classList.toggle('lang-cz', lang === 'cz');
  document.getElementById('btn-ua').classList.toggle('active', lang === 'ua');
  document.getElementById('btn-cz').classList.toggle('active', lang === 'cz');
  document.getElementById('btn-ua').setAttribute('aria-pressed', lang === 'ua' ? 'true' : 'false');
  document.getElementById('btn-cz').setAttribute('aria-pressed', lang === 'cz' ? 'true' : 'false');
  document.documentElement.lang = lang === 'cz' ? 'cs' : 'uk';
  updateFormOptions(lang);
  refreshPriceDisplay();
}

function refreshPriceDisplay(){
  var lang = document.body.classList.contains('lang-cz') ? 'cz' : 'ua';
  var showCountry = lang === 'cz' ? 'cz' : currentPriceCountry;
  document.querySelectorAll('.price-rows').forEach(function(el){
    el.style.display = el.dataset.country === showCountry ? '' : 'none';
  });
}

function updateFormOptions(lang){
  var serviceOpts = lang === 'cz'
    ? ['Vyber službu','Obočí','Rty','Oči','Tetování / mini-tetování']
    : ['Оберіть послугу','Брови','Губи','Очі','Тату / міні-тату'];
  var locOpts = lang === 'cz'
    ? ['Vyber lokalitu','Ukrajina · Ťačiv-Ternovo','Česko · Náchod / Hradec Králové']
    : ['Оберіть локацію','Україна · Терново-Тячів','Чехія · Наход / Градець Кралове'];
  var svc = document.getElementById('f-service');
  var loc = document.getElementById('f-location');
  svc.innerHTML = serviceOpts.map(function(t,i){return '<option value="'+(i===0?'':t)+'">'+t+'</option>';}).join('');
  loc.innerHTML = locOpts.map(function(t,i){return '<option value="'+(i===0?'':t)+'">'+t+'</option>';}).join('');
  var namePh = lang === 'cz' ? 'Jméno' : 'Ім\'я';
  var phonePh = lang === 'cz' ? 'Telefon' : 'Телефон';
  var datePh = lang === 'cz' ? 'Preferované datum' : 'Бажана дата';
  document.getElementById('f-name').placeholder = namePh;
  document.getElementById('f-phone').placeholder = phonePh;
  document.getElementById('f-date').placeholder = datePh;
}
updateFormOptions('ua');
refreshPriceDisplay();

function setPriceCountry(country, btn){
  currentPriceCountry = country;
  document.querySelectorAll('.price-tab').forEach(function(b){
    b.classList.remove('active');
    b.style.background='transparent';
    b.style.color='var(--cream-dim)';
  });
  btn.classList.add('active');
  btn.style.background='var(--gold)';
  btn.style.color='var(--black)';
  refreshPriceDisplay();
}

function toggleFaq(btn){
  var item = btn.closest('.faq-item');
  var wasOpen = item.classList.contains('open');
  document.querySelectorAll('.faq-item').forEach(function(el){
    var open = el === item && !wasOpen;
    el.classList.toggle('open', open);
    el.querySelector('.faq-q').setAttribute('aria-expanded', open ? 'true' : 'false');
  });
}

function filterGallery(cat, btn){
  document.querySelectorAll('.gallery-filter button').forEach(function(b){b.classList.remove('active');});
  btn.classList.add('active');
  document.querySelectorAll('.gallery-frame').forEach(function(el){
    if(cat === 'all'){
      el.classList.toggle('hidden', el.classList.contains('gallery-item-extra'));
    } else {
      el.classList.toggle('hidden', el.dataset.cat !== cat);
    }
  });
}

function showMoreCerts(){
  document.querySelectorAll('.cert-frame.cert-thumb-extra').forEach(function(el){
    el.classList.remove('hidden');
  });
  var moreWrap = document.getElementById('cert-more-wrap');
  if(moreWrap){ moreWrap.style.display = 'none'; }
}

/* Stagger reveal for cards, curtain reveal for master photos, cursor spotlight */
(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = ('IntersectionObserver' in window);
  var cards = document.querySelectorAll('.reveal');
  var photos = document.querySelectorAll('.reveal-photo');
  if(reduce || !hasIO){
    cards.forEach(function(c){ c.classList.add('in'); });
    photos.forEach(function(p){ p.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(entries){
      var batch = entries.filter(function(e){ return e.isIntersecting; })
        .sort(function(a,b){ return a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left; });
      batch.forEach(function(entry, i){
        var el = entry.target;
        io.unobserve(el);
        el.style.transitionDelay = (i * 130) + 'ms';
        el.style.setProperty('--d', (i * 130) + 'ms');
        requestAnimationFrame(function(){ requestAnimationFrame(function(){ el.classList.add('in'); }); });
        setTimeout(function(){
          el.classList.remove('reveal'); el.classList.remove('in'); el.style.transitionDelay = '';
        }, i * 130 + (el.classList.contains('benefit-card') ? 2700 : el.classList.contains('faq-item') ? 1700 : 1300));
      });
    }, {threshold:0.18, rootMargin:'0px 0px -6% 0px'});
    cards.forEach(function(c){ io.observe(c); });
    var po = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          po.unobserve(en.target);
          requestAnimationFrame(function(){ requestAnimationFrame(function(){ en.target.classList.add('in'); }); });
        }
      });
    }, {threshold:0.3});
    photos.forEach(function(p){ po.observe(p); });
  }
  document.querySelectorAll('.benefit-card,.review-shot,.faq-item').forEach(function(card){
    var raf = null;
    card.addEventListener('pointermove', function(e){
      if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = null;
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  });
})();

/* Lazy media loader: the page stays light, photos arrive as the visitor scrolls */
(function(){
  var M = window.__M = window.__M || {};
  var CH = {'about':1,'contact':1,'more-brows':1,'more-certs':1,'more-eyes':1,'more-lips':1,'more-tattoo':1,'portfolio':1,'services':1,'team':1,'testimonials':1,'video':1};
  var loaded = {};
  function apply(){
    document.querySelectorAll('img[data-k]').forEach(function(img){
      var d = M[img.getAttribute('data-k')];
      if(d){ img.src = d; img.removeAttribute('data-k'); }
    });
  }
  window.__applyMedia = apply;
  function load(name){
    if(!CH[name] || loaded[name]) return;
    /* photos are normal files in images/; the bundles are needed only by pages that still have data-k */
    if(name !== 'video' && !document.querySelector('img[data-k]')) return;
    loaded[name] = 1;
    var sc = document.createElement('script');
    sc.src = 'media/m-' + name + '.js'; sc.async = true;
    document.head.appendChild(sc);
  }
  var secs = document.querySelectorAll('section[id]');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ io.unobserve(e.target); load(e.target.id); } });
    }, {rootMargin:'700px 0px'});
    secs.forEach(function(sc){ io.observe(sc); });
  } else {
    window.addEventListener('load', function(){ Object.keys(CH).forEach(function(n){ if(n !== 'video') load(n); }); });
  }
  window.addEventListener('load', function(){ setTimeout(function(){ load('about'); }, 800); });
  /* extra portfolio photos load only when a filter or "show more" is used */
  document.addEventListener('click', function(e){
    var t = e.target.closest ? e.target : null; if(!t) return;
    var f = t.closest('.gallery-filter button');
    if(f){
      var cat = f.getAttribute('data-arg');
      if(cat && cat !== 'all') load('more-' + cat);
    }
    if(t.closest('#cert-more-wrap')){ load('more-certs'); }
  });

  /* Hero video: the file video/hero-bg.mp4 is used; if it is missing, an embedded copy loads instead */
  var v = document.querySelector('.hero-bg-video');
  if(v){
    var srcEl = v.querySelector('source');
    window.__useVideo = function(){
      try{
        var bin = atob(M.video), bytes = new Uint8Array(bin.length);
        for(var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        v.muted = true;
        v.src = URL.createObjectURL(new Blob([bytes], {type:'video/mp4'}));
        var p = v.play(); if(p && p.catch) p.catch(function(){});
      }catch(e){}
    };
    if(srcEl) srcEl.addEventListener('error', function(){ load('video'); });
    function kick(){ if(v.paused){ var q = v.play(); if(q && q.catch) q.catch(function(){}); } }
    ['touchstart','click','scroll','keydown'].forEach(function(ev){ window.addEventListener(ev, kick, {once:true, passive:true}); });
  }
})();

/* A phone number needs at least 7 digits; the server checks the same */
function phoneOk(v){ var n = v.replace(/\D/g, '').length; return n >= 7 && n <= 20; }

/* One-time form pass from the server. Bots that post straight to the address do not have it */
var formPass = null;
function getFormPass(){
  if(formPass && Date.now() - formPass.at < 3600000) return formPass.ready;
  var pass = { at: Date.now() };
  pass.ready = fetch('/api/booking', { cache: 'no-store' })
    .then(function(res){ return res.json(); })
    .then(function(d){
      if(!d || !d.token) throw new Error('no pass');
      pass.at = Date.now();
      return d.token;
    });
  pass.ready.catch(function(){ if(formPass === pass) formPass = null; });
  formPass = pass;
  return pass.ready;
}
function takeFormPass(){
  return getFormPass().then(function(token){
    var wait = formPass ? 2300 - (Date.now() - formPass.at) : 0;
    formPass = null;
    return wait > 0 ? new Promise(function(done){ setTimeout(function(){ done(token); }, wait); }) : token;
  });
}

function submitBooking(e){
  e.preventDefault();
  var ok = true;
  var name = document.getElementById('f-name');
  var phone = document.getElementById('f-phone');
  var service = document.getElementById('f-service');
  var location = document.getElementById('f-location');
  var date = document.getElementById('f-date');
  var errEl = document.getElementById('form-err');
  document.getElementById('err-name').classList.toggle('show', !name.value.trim());
  document.getElementById('err-phone').classList.toggle('show', !phoneOk(phone.value));
  document.getElementById('err-service').classList.toggle('show', !service.value);
  if(!name.value.trim() || !phoneOk(phone.value) || !service.value){ ok = false; }
  if(ok){
    if(errEl){ errEl.classList.remove('show'); }
    var submitBtn = document.querySelector('#booking-form button[type="submit"]');
    if(submitBtn){ submitBtn.disabled = true; }
    var lang = document.body.classList.contains('lang-cz') ? 'cz' : 'ua';
    document.getElementById('form-ok').classList.remove('show');
    var extra = document.getElementById('f-extra');
    takeFormPass().then(function(token){ return fetch('/api/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.value.trim(),
        phone: phone.value.trim(),
        service: service.options[service.selectedIndex] ? service.options[service.selectedIndex].text : service.value,
        location: location && location.options[location.selectedIndex] ? location.options[location.selectedIndex].text : '',
        date: date ? date.value.trim() : '',
        lang: lang,
        extra: extra ? extra.value : '',
        token: token
      })
    }); }).then(function(res){ return res.json(); }).then(function(data){
      if(submitBtn){ submitBtn.disabled = false; }
      if(data && data.ok){
        document.getElementById('form-ok').classList.add('show');
        document.getElementById('booking-form').reset();
        updateFormOptions(lang);
      } else {
        if(errEl){ errEl.classList.add('show'); }
      }
    }).catch(function(){
      if(submitBtn){ submitBtn.disabled = false; }
      if(errEl){ errEl.classList.add('show'); }
    });
  }
  return false;
}

/* Photos that load on the way change the page height, so the position is corrected once the scroll stops.
   Any scroll, touch or key press by the visitor cancels the correction */
function keepOnSection(id){
  var target = document.getElementById(id), last = null, tries = 0;
  var events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
  function stop(){
    clearInterval(timer);
    events.forEach(function(n){ window.removeEventListener(n, stop); });
  }
  var timer = setInterval(function(){
    var top = Math.round(target.getBoundingClientRect().top);
    if(top !== last){ last = top; return; }
    if(Math.abs(top) < 60 || ++tries > 2){ stop(); return; }
    last = null;
    target.scrollIntoView();
  }, 150);
  events.forEach(function(n){ window.addEventListener(n, stop, { passive: true }); });
}
function scrollToSection(id){
  keepOnSection(id);
  document.getElementById(id).scrollIntoView();
}

/* Buttons and the form are connected here, because the security policy blocks code inside HTML attributes */
(function(){
  var actions = {
    toggleMenu: toggleMenu,
    closeMenu: closeMenu,
    showMoreCerts: showMoreCerts,
    setLang: setLang,
    setPriceCountry: setPriceCountry,
    filterGallery: filterGallery,
    toggleFaq: function(arg, el){ toggleFaq(el); },
    scrollTo: scrollToSection
  };
  document.querySelectorAll('[data-action]').forEach(function(el){
    var run = actions[el.getAttribute('data-action')];
    if(run) el.addEventListener('click', function(){ run(el.getAttribute('data-arg'), el); });
  });
  /* links to sections of the same page: the browser scrolls as before, only the final position is corrected */
  document.querySelectorAll('#nav-links a[href^="#"], footer a[href^="#"]').forEach(function(a){
    var id = a.getAttribute('href').slice(1);
    if(document.getElementById(id)) a.addEventListener('click', function(e){
      if(!e.ctrlKey && !e.metaKey && !e.shiftKey) keepOnSection(id);
    });
  });
  var form = document.getElementById('booking-form');
  form.addEventListener('submit', submitBooking);
  form.addEventListener('focusin', function(){ getFormPass().catch(function(){}); }, {once:true});
})();
