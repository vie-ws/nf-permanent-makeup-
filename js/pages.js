/* Additions for the multi-page version: keeps the chosen language between pages. */
(function(){
  var KEY = 'nf-lang';
  function read(){ try{ return sessionStorage.getItem(KEY); }catch(e){ return null; } }
  function save(v){ try{ sessionStorage.setItem(KEY, v); }catch(e){} }
  if(read() === 'cz') setLang('cz');
  document.getElementById('btn-ua').addEventListener('click', function(){ save('ua'); });
  document.getElementById('btn-cz').addEventListener('click', function(){ save('cz'); });
})();
