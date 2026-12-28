/* LeadLab shared script: header, tabs, scroll-reveal, phone demo, samples gallery. No dependencies. */
(function(){
  var root=document.documentElement; root.classList.add('js');
  var rm=window.matchMedia('(prefers-reduced-motion: reduce)');
  var hd=document.getElementById('top');
  function onScroll(){ if(hd) hd.classList.toggle('stuck',window.scrollY>8); }
  addEventListener('scroll',onScroll,{passive:true}); onScroll();

  /* keep the active tab visible in the scrollable mobile tab bar */
  var cur=document.querySelector('.tabs a[aria-current="page"]');
  if(cur){ var ul=cur.closest('ul'); ul.scrollLeft=Math.max(0,cur.offsetLeft-16); }

  /* ---------- samples gallery ----------
     Pages define window.SAMPLES = {min, ratio, placeholders:[...], items:[...]} before this script runs.
     item: {type:'image'|'video', src, poster, alt, title, caption, ratio}
     If items is empty, labelled "Samples coming soon" slots are shown. See README_portfolio.md. */
  var host=document.getElementById('samples'), cfg=window.SAMPLES;
  function el(tag,cls,txt){var e=document.createElement(tag); if(cls)e.className=cls; if(txt)e.textContent=txt; return e;}
  if(host&&cfg){
    host.style.setProperty('--min',(cfg.min||240)+'px');
    var items=cfg.items||[];
    if(cfg.cols2) host.classList.add('cols2'); /* 2 columns on phones */
    if(items.length){
      items.forEach(function(it,i){
        var fig=el('figure','rv'); fig.style.setProperty('--d',(i*0.08)+'s');
        var r=(it.ratio||cfg.ratio||'1/1');
        var m;
        if(it.type==='video'){
          m=document.createElement('video');
          m.controls=true; m.preload='none'; m.setAttribute('playsinline','');
          m.muted=false; m.autoplay=false; /* never autoplay; viewer starts it */
          if(it.poster) m.poster=it.poster;
          m.setAttribute('aria-label',it.title||'Video sample');
          var s=document.createElement('source'); s.src=it.src;
          s.type=/\.webm$/i.test(it.src)?'video/webm':'video/mp4'; m.appendChild(s);
        } else {
          m=document.createElement('img'); m.src=it.src; m.alt=it.alt||it.title||'';
          m.loading='lazy'; m.decoding='async';
          if(it.w) m.width=it.w; if(it.h) m.height=it.h;
        }
        m.style.setProperty('--r',r); fig.appendChild(m);
        if(it.title||it.caption){
          var fc=el('figcaption'); if(it.title) fc.appendChild(el('b','',it.title));
          if(it.caption) fc.appendChild(document.createTextNode(it.caption)); fig.appendChild(fc);
        }
        host.appendChild(fig);
      });
    } else {
      (cfg.placeholders||['Sample','Sample','Sample']).forEach(function(label,i){
        var d=el('div','ph rv'); d.style.setProperty('--r',cfg.ratio||'1/1'); d.style.setProperty('--d',(i*0.08)+'s');
        d.setAttribute('role','img'); d.setAttribute('aria-label',label+': samples coming soon');
        d.appendChild(el('span','k',label));
        var t=el('span','t','Samples coming soon'); d.appendChild(t);
        d.appendChild(el('span','r',(cfg.ratio||'1/1').replace('/',' : ')));
        host.appendChild(d);
      });
    }
  }

  /* only one video plays at a time */
  document.addEventListener('play',function(e){
    [].forEach.call(document.querySelectorAll('video'),function(v){ if(v!==e.target) v.pause(); });
  },true);

  /* ---------- scroll reveal ---------- */
  var els=[].slice.call(document.querySelectorAll('.rv'));
  var steps=document.getElementById('steps');
  if('IntersectionObserver' in window && !rm.matches){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
    },{threshold:.12,rootMargin:'0px 0px -6% 0px'});
    els.forEach(function(x){io.observe(x)}); if(steps) io.observe(steps);
  } else { els.forEach(function(x){x.classList.add('in')}); if(steps) steps.classList.add('in'); }

  /* ---------- phone: quiet -> active ---------- */
  var phone=document.getElementById('phone');
  if(phone){
    var avatar=document.getElementById('avatar');
    var btns=[].slice.call(document.querySelectorAll('.toggle button'));
    var timer, paused=false, visible=false;
    var set=function(s){
      phone.dataset.state=s;
      avatar.style.background = s==='active' ? '#1f3f9e' : '';
      btns.forEach(function(b){b.setAttribute('aria-pressed', b.dataset.set===s)});
    };
    var cycle=function(){
      clearTimeout(timer);
      if(paused||rm.matches||!visible) return;
      set('quiet');
      timer=setTimeout(function(){ set('active'); timer=setTimeout(cycle,9000); },2800);
    };
    set(rm.matches?'active':'quiet');
    btns.forEach(function(b){ b.addEventListener('click',function(){ paused=true; clearTimeout(timer); set(b.dataset.set); }); });
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        var v=es[0].isIntersecting;
        if(v&&!visible){visible=true; cycle();} else if(!v){visible=false; clearTimeout(timer);}
      },{threshold:.4}).observe(phone);
    } else { set('active'); }
  }
})();
