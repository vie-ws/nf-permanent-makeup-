document.documentElement.classList.add("js");
/* Google Fonts load without blocking the page, then switch on */
(function(){
  var l = document.getElementById('gfonts'); if(!l) return;
  function on(){ l.media = 'all'; }
  l.addEventListener('load', on);
  if(l.sheet) on();
})();
