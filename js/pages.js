/* Additions for the multi-page version: keeps the chosen language between pages
   and loads the full photo set on service pages. */
(function(){
  var KEY = 'nf-lang';
  function read(){ try{ return sessionStorage.getItem(KEY); }catch(e){ return null; } }
  function save(v){ try{ sessionStorage.setItem(KEY, v); }catch(e){} }
  if(read() === 'cz') setLang('cz');
  document.getElementById('btn-ua').addEventListener('click', function(){ save('ua'); });
  document.getElementById('btn-cz').addEventListener('click', function(){ save('cz'); });

  document.querySelectorAll('section[data-chunk]').forEach(function(sec){
    function load(){
      if(!sec.querySelector('img[data-k]')) return;
      var s = document.createElement('script');
      s.src = 'media/m-' + sec.getAttribute('data-chunk') + '.js'; s.async = true;
      document.head.appendChild(s);
    }
    if(!('IntersectionObserver' in window)){ load(); return; }
    var io = new IntersectionObserver(function(es){
      if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); load(); }
    }, {rootMargin:'700px 0px'});
    io.observe(sec);
  });
})();
