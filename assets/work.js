(()=>{
const $=(s,r=document)=>r.querySelector(s),cards=[...document.querySelectorAll('.card')],box=$('#box'),stage=$('.stage');let at=0;
$('#theme').onclick=()=>{const l=document.body.classList.toggle('light');try{localStorage.akTheme=l?'light':'dark'}catch(e){}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=matchMedia('(hover:hover)').matches;
const start=c=>{const v=$('video',c);if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(()=>c.classList.add('on')).catch(()=>{})};
const stop=c=>{const v=$('video',c);if(!v)return;c.classList.remove('on');v.pause()};
if(!calm){if(hover)cards.forEach(c=>{c.addEventListener('pointerenter',()=>start(c));c.addEventListener('pointerleave',()=>stop(c));c.addEventListener('focus',()=>start(c));c.addEventListener('blur',()=>stop(c))});
else{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start(e.target):stop(e.target)),{rootMargin:'-30% 0px -30% 0px'});cards.filter(c=>c.dataset.video!==undefined).forEach(c=>io.observe(c))}}
function show(i){at=(i+cards.length)%cards.length;const c=cards[at];cards.forEach(stop);stage.textContent='';let m;
if(c.dataset.video!==undefined){m=document.createElement('video');m.src=c.href;m.controls=true;m.playsInline=true;m.autoplay=true;m.poster=$('img',c).src;m.className=c.dataset.tall?'t':'w'}else{m=new Image;m.src=c.href;m.alt=$('img',c).alt}
stage.append(m);$('.bar strong').textContent=c.dataset.title;$('.bar span').textContent=c.dataset.sub;if(!box.open){box.showModal();document.documentElement.style.overflow='hidden'}history.replaceState(null,'','#'+c.id)}
cards.forEach((c,i)=>c.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(i)}));
box.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)show(at+ +g.dataset.go);else if(e.target.closest('[data-close]')||e.target===stage)box.close()});
box.addEventListener('close',()=>{stage.textContent='';document.documentElement.style.overflow='';history.replaceState(null,'',location.pathname);cards[at].focus({preventScroll:true});cards[at].scrollIntoView({block:'nearest'})});
document.addEventListener('keydown',e=>{if(!box.open||e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});
const h=cards.findIndex(c=>'#'+c.id===location.hash);if(h>-1)show(h);
})();
