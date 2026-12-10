/* 눈썹하다 모바일 동작: 고민 선택 시 추천 프로그램을 그 질문 바로 아래에, 서브 메뉴 현재 페이지 보이게 */
(function () {
  var mq = matchMedia('(max-width:859.98px)');
  var st = document.createElement('style'); st.id = 'bh-mob-dyn'; document.head.appendChild(st);
  function fit() {
    var q = document.querySelector('[data-mx="fit-q"]'); if (!q) { st.textContent = ''; return; }
    var bs = q.querySelectorAll('button'), idx = -1;
    for (var i = 0; i < bs.length; i++) { var bg = bs[i].style.backgroundColor || ''; var on = /52,\s*52,\s*52|#343434/i.test(bg); bs[i].classList.toggle('bh-on', on); if (on) idx = i; }
    st.textContent = idx < 0 ? '' : '@media (max-width:859.98px){[data-mx="fit-r"]{order:' + ((idx + 1) * 2 + 1) + '!important}}';
  }
  function subnav() {
    if (!mq.matches) return;
    var ns = document.querySelectorAll('[data-mx="subnav"]');
    for (var i = 0; i < ns.length; i++) { var a = ns[i].querySelector('[data-on]'); if (a) ns[i].scrollLeft = Math.max(0, a.offsetLeft - (ns[i].clientWidth - a.offsetWidth) / 2); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-mx="fit-q"] button'); if (!b) return;
    var top0 = b.getBoundingClientRect().top;
    var n = 0; (function tick() { fit(); if (mq.matches) { var d = b.getBoundingClientRect().top - top0; if (Math.abs(d) > 1) { window.scrollBy(0, d); top0 = b.getBoundingClientRect().top; } } if (++n < 12) requestAnimationFrame(tick); })();
  }, true);
  function all() { fit(); subnav(); }
  window.addEventListener('hashchange', function () { setTimeout(all, 60); setTimeout(all, 600); });
  window.addEventListener('load', function () { all(); setTimeout(all, 800); });
  if (document.readyState !== 'loading') setTimeout(all, 300);
})();