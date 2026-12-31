(function(){
  if (window.matchMedia('(max-width: 640px)').matches) {
    var v = document.currentScript.previousElementSibling;
    if (v && v.tagName === 'VIDEO') { v.poster = 'images/hero-poster-mobile.webp'; }
  }
})();
