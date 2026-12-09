/* 눈썹하다: 사진이 틀 때문에 잘리지 않게, 틀을 사진 비율에 맞춤 (사진 보정·확대 없음, 빈 영역 없음)
   대상: 아래 목록의 사진 + 관리자에서 새로 올린 사진(/assets/uploads/) */
(function(){
  var FIT={'6e39d411':1,'dd452376':1,'0603265789':1,'0ad8574350':1,'0bb2eabace':1,'1085486be6':1,'26c760b629':1,'3fc98db7bf':1,'4b7bc090fd':1,'521f197733':1,'6d7f2d4514':1,'716e93ca95':1,'7fd3dd7e0e':1,'9bf05d353c':1,'a4e547a338':1,'c1f37c4c87':1,'e1fa606991':1,'f1373ad39b':1,'f31f00a894':1,'5287af8c5b':1,'591fd9a811':1};
  function key(src){var f=(src||'').split('?')[0].split('/').pop();return f.replace(/\.[a-z0-9]+$/i,'');}
  function want(src){return !!src&&(FIT[key(src)]||src.indexOf('/assets/uploads/')>=0);}
  function imgOf(s){return s._img||s.querySelector('img')||(s.shadowRoot&&s.shadowRoot.querySelector('img'));}
  function vis(s){var o=s.style.opacity;return o!==''?parseFloat(o):parseFloat(getComputedStyle(s).opacity);}
  function px(v){return /px$/.test(v||'');}
  function fitOne(s){
    var src=s.getAttribute('src')||'';var pe=s.parentElement;if(!pe)return;
    var on=want(src);
    if(!on){ if(pe.dataset.bhFit&&![].some.call(pe.querySelectorAll('image-slot'),function(o){return want(o.getAttribute('src'));})){ restore(pe); } return; }
    var im=imgOf(s);if(!im||!im.naturalWidth){ if(im&&!im._bhw){im._bhw=1;im.addEventListener('load',function(){fitOne(s);});} return; }
    var r=im.naturalWidth/im.naturalHeight;var ps=pe.style;
    if(!pe.dataset.bhFit){pe.dataset.bhFit='1';pe.dataset.bhW=ps.width;pe.dataset.bhH=ps.height;pe.dataset.bhAR=ps.aspectRatio||'';}
    var abs=getComputedStyle(s).position==='absolute';
    if(px(pe.dataset.bhW)&&px(pe.dataset.bhH)){ // 작은 썸네일: 높이 유지, 너비 조정
      ps.width=Math.round(parseFloat(pe.dataset.bhH)*r)+'px';return; }
    if(pe.dataset.bhAR){ ps.aspectRatio=String(r); pair(pe); return; } // 카드·사진 칸: 비율만 사진에 맞춤
    if(!abs){ // 배경처럼 깔린 사진(히어로): 위로 올라가며 inset:0 아닌 첫 상자의 높이를 사진 비율로
      var hb=pe;while(hb.parentElement&&/inset:\s*0/.test(hb.getAttribute('style')||''))hb=hb.parentElement;
      if(!hb.dataset.bhHero){hb.dataset.bhHero='1';hb.dataset.bhH0=hb.style.height;}
      hb.style.height=Math.round(hb.getBoundingClientRect().width/r)+'px';return; }
    if(abs){ // 겹쳐 놓은 미리보기: 보이는 사진 기준으로 칸 높이 조정
      if(vis(s)<0.5)return;
      var box=pe;if(getComputedStyle(pe).position==='absolute'&&pe.parentElement)box=pe.parentElement;
      if(!box.dataset.bhFitBox){box.dataset.bhFitBox='1';box.dataset.bhH0=box.style.height;box.style.transition=(box.style.transition?box.style.transition+',':'')+'height .5s ease';}
      box.style.height=Math.round(box.getBoundingClientRect().width/r)+'px';box.dataset.bhOwner=s.id||'x';
    }
  }
  // 2칸 그리드(전·후 짝): 칸 너비를 사진 비율대로 나눠 두 사진 높이를 같게
  function pair(pe){var gp=pe.parentElement;if(!gp||getComputedStyle(gp).display!=='grid'||gp.children.length<2)return;var rs=[];
    for(var i=0;i<gp.children.length;i++){var c=gp.children[i],sl=c.querySelector('image-slot'),im=sl&&imgOf(sl);if(!im||!im.naturalWidth)return;rs.push(im.naturalWidth/im.naturalHeight);c.style.aspectRatio=String(im.naturalWidth/im.naturalHeight);}
    if(!gp.dataset.bhCols)gp.dataset.bhCols=gp.style.gridTemplateColumns||'';gp.style.gridTemplateColumns=rs.map(function(x){return x.toFixed(4)+'fr';}).join(' ');}
  function restore(pe){var hb=pe;while(hb.parentElement&&/inset:\s*0/.test(hb.getAttribute('style')||''))hb=hb.parentElement;if(hb.dataset.bhHero){hb.style.height=hb.dataset.bhH0||'';delete hb.dataset.bhHero;}var ps=pe.style;ps.width=pe.dataset.bhW||'';ps.height=pe.dataset.bhH||'';ps.aspectRatio=pe.dataset.bhAR||'';delete pe.dataset.bhFit;}
  function resetBoxes(){document.querySelectorAll('[data-bh-fit-box]').forEach(function(b){var owner=b.dataset.bhOwner&&document.getElementById(b.dataset.bhOwner);var keep=false;
      b.querySelectorAll('image-slot').forEach(function(s){if(want(s.getAttribute('src'))&&vis(s)>=0.5)keep=true;});
      if(!keep){b.style.height=b.dataset.bhH0||'';delete b.dataset.bhOwner;}});}
  // 스크롤 버벅임 방지: 겹쳐 놓고 바꿔 보여주는 사진은 별도 레이어 + 미리 디코딩
  function warm(){document.querySelectorAll('image-slot').forEach(function(s){var st=s.getAttribute('style')||'';if(/transition:\s*opacity/.test(st)&&s.style.willChange!=='opacity')s.style.willChange='opacity';var im=imgOf(s);if(im&&!im._bhd&&im.decode){im._bhd=1;var d=function(){im.decode().catch(function(){});};if(im.complete&&im.naturalWidth)d();else im.addEventListener('load',d);}});}
  var q=0;function run(){q=0;resetBoxes();warm();document.querySelectorAll('image-slot').forEach(fitOne);}
  function soon(){if(!q)q=requestAnimationFrame(run);}
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='childList'||m.attributeName==='src'||(m.attributeName==='style'&&m.target.tagName==='IMAGE-SLOT')){soon();return;}}})
    .observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','style']});
  addEventListener('resize',soon);addEventListener('hashchange',function(){setTimeout(soon,50);});addEventListener('load',soon);document.addEventListener('transitionend',function(e){if(e.target.tagName==='IMAGE-SLOT')soon();},true);soon();
})();