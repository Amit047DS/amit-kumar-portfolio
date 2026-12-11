(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],root=document.documentElement,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,rich=fine&&!calm;
$('#theme').onclick=()=>{const l=document.body.classList.toggle('light');try{localStorage.akTheme=l?'light':'dark'}catch(e){}};

// one ticker for everything
const jobs=new Set;let prev=performance.now();
if(!calm)requestAnimationFrame(function f(t){const d=clamp(t-prev,0,40);prev=t;jobs.forEach(j=>j(d));requestAnimationFrame(f)});
const near=(el,fn,m='10%')=>new IntersectionObserver(e=>fn(e[e.length-1].isIntersecting),{rootMargin:m}).observe(el);
const M={x:-999,y:-999};
addEventListener('pointermove',e=>{if(e.pointerType!='touch'){M.x=e.clientX;M.y=e.clientY}},{passive:true});
root.addEventListener('pointerleave',()=>{M.x=M.y=-999});

// big type: fit to its box, letters stretch toward the pointer
$$('[data-split]').forEach(el=>{
  const t=el.textContent;el.textContent='';
  const s=document.createElement('span');s.className='sr';s.textContent=t;el.append(s);
  const words=t.split(' ').map((w,i,a)=>{
    const g=document.createElement('span');g.setAttribute('aria-hidden','true');g.style.whiteSpace='nowrap';
    [...w].forEach(c=>{const l=document.createElement('span');l.className='l';l.textContent=c;g.append(l)});el.append(g);
    if(!('fit' in el.dataset)&&i<a.length-1){const sp=document.createElement('span');sp.setAttribute('aria-hidden','true');sp.textContent=' ';el.append(sp)}
    return g});
  const ls=$$('.l',el).map(n=>({n,v:0,c:0,s:0,w:1}));
  const fit=()=>{
    if('fit' in el.dataset){const gap=innerWidth<=700?+el.dataset.gapS:+el.dataset.gap;el.style.fontSize='100px';const w=words.reduce((a,g)=>a+g.offsetWidth,0);el.style.fontSize=el.clientWidth*(1-gap)/w*100+'px'}
    ls.forEach(l=>{l.n.style.transform='';const r=l.n.getBoundingClientRect();l.c=r.left+r.width/2;l.w=r.width})};
  fit();document.fonts.ready.then(fit);addEventListener('load',fit);let W=innerWidth;addEventListener('resize',()=>{if(innerWidth!=W){W=innerWidth;fit()}});
  if(calm)return;
  if(el.matches('h1'))ls.forEach((l,i)=>l.n.animate([{transform:'scaleY(0)',opacity:0},{transform:'scaleY(1.12)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:850,delay:60+i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
  if(!rich)return;
  let on=false;near(el,v=>on=v);const amt=+el.dataset.split||.22;
  jobs.add(()=>{if(!on)return;const r=el.getBoundingClientRect(),inY=M.y>r.top-120&&M.y<r.bottom+120;
    ls.forEach(l=>{const f=inY?Math.exp(-(((M.x-l.c)/(l.w*1.35))**2)):0;l.s=(l.s+(f-l.v)*.09)*.8;l.v+=l.s;
      if(Math.abs(l.v)>.001||Math.abs(l.s)>.001)l.n.style.transform=`scaleY(${1+l.v*amt})`;else if(l.n.style.transform)l.n.style.transform=''})})});

// pointer follower with a label
if(rich){
  const c=document.createElement('div');c.id='cur';c.setAttribute('aria-hidden','true');c.innerHTML='<i></i><b></b>';document.body.append(c);root.classList.add('has-cur');
  const b=$('b',c);let x=0,y=0,live=false;
  const look=t=>{const l=t.closest&&t.closest('[data-cur]'),o=t.closest&&t.closest('a,button');c.classList.toggle('tag',!!l);c.classList.toggle('over',!l&&!!o);if(l)b.textContent=l.dataset.cur};
  addEventListener('pointermove',e=>{if(e.pointerType=='touch')return;if(!live){x=e.clientX;y=e.clientY;live=true}c.classList.toggle('in',!$('dialog[open]'));look(e.target)},{passive:true});
  addEventListener('scroll',()=>{if(live&&M.x>0){const t=document.elementFromPoint(M.x,M.y);t&&look(t)}},{passive:true});
  root.addEventListener('pointerleave',()=>{c.classList.remove('in');live=false});
  addEventListener('pointerdown',()=>c.classList.add('down'));addEventListener('pointerup',()=>c.classList.remove('down'));
  jobs.add(()=>{if(M.x<0)return;x+=(M.x-x)*.24;y+=(M.y-y)*.24;c.style.transform=`translate(${x}px,${y}px)`});

  // buttons lean to the pointer
  $$('[data-mag]').forEach(m=>{
    m.addEventListener('pointermove',e=>{const r=m.getBoundingClientRect();m.style.transition='background .2s,color .2s';m.style.translate=`${clamp((e.clientX-r.left-r.width/2)*.2,-14,14)}px ${clamp((e.clientY-r.top-r.height/2)*.3,-9,9)}px`});
    m.addEventListener('pointerleave',()=>{m.style.transition='translate .5s cubic-bezier(.3,1.8,.5,1),background .2s,color .2s';m.style.translate='0 0'})});

  // category cards turn in depth
  $$('.cat').forEach(k=>{const m=$('.m',k);
    k.addEventListener('pointermove',e=>{const r=k.getBoundingClientRect(),u=clamp((e.clientX-r.left)/r.width,0,1)-.5,v=clamp((e.clientY-r.top)/m.offsetHeight,0,1)-.5,s=k.style;k.classList.add('live');
      s.setProperty('--ry',u*9+'deg');s.setProperty('--rx',-v*8+'deg');s.setProperty('--px',-u*14+'px');s.setProperty('--py',-v*10+'px');s.setProperty('--gx',(u+.5)*100+'%');s.setProperty('--gy',(v+.5)*100+'%')});
    k.addEventListener('pointerleave',()=>{k.classList.remove('live');['--rx','--ry','--px','--py'].forEach(p=>k.style.removeProperty(p))})});

  const nx=$('.next');
  if(nx)nx.addEventListener('pointermove',e=>{const r=nx.getBoundingClientRect();nx.style.setProperty('--nx',((e.clientX-r.left)/r.width-.7)*160+'px');nx.style.setProperty('--ny',((e.clientY-r.top)/r.height-.5)*50+'px')});

  // hero: light follows, portrait and name part in depth
  const hero=$('.hero');
  if(hero){const sky=$('.sky'),me=$('.me img'),h1=$('h1',hero);let a=0,d=0,on=true;near(hero,v=>on=v);
    hero.addEventListener('pointermove',e=>{const r=sky.getBoundingClientRect();sky.style.setProperty('--mx',e.clientX-r.left+'px');sky.style.setProperty('--my',e.clientY-r.top+'px');sky.style.setProperty('--mo',1)});
    hero.addEventListener('pointerleave',()=>sky.style.setProperty('--mo',0));
    jobs.add(()=>{if(!on)return;const u=M.x<0?0:M.x/innerWidth-.5,v=M.x<0?0:M.y/innerHeight-.5;a+=(u-a)*.07;d+=(v-d)*.07;me.style.translate=`${a*28}px ${d*8+4}px`;h1.style.translate=`${-a*14}px ${-d*6}px`})}
}
if(!calm){const me=$('.me img');if(me)me.animate([{transform:'translateY(9%)',opacity:0},{transform:'none',opacity:1}],{duration:900,easing:'cubic-bezier(.2,.8,.2,1)'})}

// marquees speed up and lean with the scroll
let sp=0,ly=scrollY;jobs.add(()=>{const y=scrollY;sp+=((y-ly)-sp)*.12;ly=y});
$$('[data-run]').forEach(el=>{
  const row=$('.row',el),first=row.children[0];if(calm){el.style.overflowX='auto';return}
  let x=0,w=0,on=false,hov=false;
  const size=()=>{w=first.getBoundingClientRect().width;const n=Math.ceil(innerWidth/Math.max(w,200))+1;while(row.children.length<n+1){const k=first.cloneNode(true);k.setAttribute('aria-hidden','true');$$('img',k).forEach(m=>m.alt='');row.append(k)}};
  size();addEventListener('load',size);addEventListener('resize',size);document.fonts.ready.then(size);near(el,v=>on=v);
  const base=+el.dataset.run,lean='lean' in el.dataset;
  if(fine&&!lean){el.onpointerenter=()=>hov=true;el.onpointerleave=()=>hov=false}
  jobs.add(d=>{if(!on||!w)return;x+=(hov?0:base*d/1000)+sp*(lean?1.1:.5)*Math.sign(base);x=((x%w)+w)%w;row.style.transform=`translateX(${-x}px)`+(lean?` skewX(${clamp(-sp*.35,-14,14)}deg)`:'')})});

// showreel opens up as it enters
const reel=$('.reel');
if(reel){const v=$('video',reel),fr=$('.fr',reel);near(reel,on=>on&&!calm&&!$('dialog[open]')?v.play().catch(()=>{}):v.pause(),'0px');
  jobs.add(()=>{const r=reel.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;fr.style.setProperty('--s',(.8+.2*clamp((innerHeight-r.top)/(innerHeight*.85),0,1)).toFixed(4))})}

// selected work: vertical scroll moves the strip sideways
const sel=$('.sel');
if(sel){const st=$('.strip',sel);let pin=false,dist=0,pad=0,x=0;
  const set=()=>{pin=rich&&innerWidth>900&&innerHeight>560;sel.classList.toggle('pin',pin);pad=parseFloat(getComputedStyle(sel).paddingTop);if(!pin)st.style.transform=sel.style.height='';else{dist=Math.max(0,st.offsetWidth-root.clientWidth);sel.style.height=dist+innerHeight+pad+'px'}};
  set();addEventListener('load',set);addEventListener('resize',set);document.fonts.ready.then(set);
  const top=()=>sel.getBoundingClientRect().top+pad;
  jobs.add(()=>{if(!pin)return;const t=top();if(t>innerHeight||t<-dist-innerHeight*1.5)return;const go=clamp(-t,0,dist);x+=(go-x)*.16;if(Math.abs(go-x)<.2)x=go;st.style.transform=`translateX(${-x}px)`});
  st.addEventListener('focusin',e=>{const k=e.target.closest('.card');if(pin&&k&&k.matches(':focus-visible')){$('.hold',sel).scrollLeft=0;scrollTo({top:scrollY+top()+clamp(k.offsetLeft-120,0,dist)})}});
  if(!calm)$$('.card',st).forEach(k=>new IntersectionObserver(e=>e[e.length-1].isIntersecting?start(k):stop(k),{threshold:.35}).observe(k))}

// easing curve you can pull
const G=$('.graph');
if(G){
  const P={a:[.2,1.25],b:[.3,1]},S=320,pad=64,tx=x=>pad+x*(S-2*pad),ty=y=>S-pad-y*(S-2*pad),path=$('path',G),arm=$$('.arm',G),H={a:$('[data-h=a]',G),b:$('[data-h=b]',G)},ls=$$('.word span'),ball=$('.track i'),pre=$$('.pre button');let an=[];
  const frames=(f,t)=>[{transform:f,offset:0},{transform:f,offset:.18,easing:`cubic-bezier(${[...P.a,...P.b].map(n=>n.toFixed(3))})`},{transform:t,offset:.62},{transform:t,offset:.8,easing:'cubic-bezier(.6,0,.8,.2)'},{transform:f,offset:1}];
  const draw=()=>{const a=P.a,b=P.b;path.setAttribute('d',`M${tx(0)} ${ty(0)}C${tx(a[0])} ${ty(a[1])} ${tx(b[0])} ${ty(b[1])} ${tx(1)} ${ty(1)}`);
    [[a,H.a],[b,H.b]].forEach(([p,h],q)=>{arm[q].setAttribute('x1',tx(q));arm[q].setAttribute('y1',ty(q));arm[q].setAttribute('x2',tx(p[0]));arm[q].setAttribute('y2',ty(p[1]));h.style.left=tx(p[0])/S*100+'%';h.style.top=ty(p[1])/S*100+'%'});
    an.forEach(x=>x.a.effect.setKeyframes(frames(x.f,x.t)));pre.forEach(p=>p.setAttribute('aria-pressed',p.dataset.c==[...a,...b].join()))};
  if(!calm){const mk=(n,f,t,d)=>an.push({f,t,a:n.animate(frames(f,t),{duration:2400,delay:d,iterations:Infinity,fill:'backwards'})});ls.forEach((l,i)=>mk(l,'translateY(105%)','translateY(0)',i*60));mk(ball,'translateX(0)','translateX(calc(100cqw - 24px))',0);near(G.parentNode,on=>an.forEach(x=>on?x.a.play():x.a.pause()))}
  const put=(k,x,y)=>{P[k]=[+clamp(x,0,1).toFixed(2),+clamp(y,-.25,1.25).toFixed(2)];draw()};
  Object.entries(H).forEach(([k,h])=>{
    const mv=e=>{const r=G.getBoundingClientRect();put(k,((e.clientX-r.left)/r.width*S-pad)/(S-2*pad),(S-pad-(e.clientY-r.top)/r.height*S)/(S-2*pad))},up=()=>h.onpointermove=null;
    h.addEventListener('pointerdown',e=>{h.setPointerCapture(e.pointerId);h.onpointermove=mv});h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up);
    h.addEventListener('keydown',e=>{const d={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];if(d){e.preventDefault();put(k,P[k][0]+d[0],P[k][1]+d[1])}})});
  pre.forEach(p=>p.onclick=()=>{const t=p.dataset.c.split(',').map(Number),f=[...P.a,...P.b],t0=performance.now(),set=c=>{P.a=c.slice(0,2);P.b=c.slice(2);draw()};if(calm)return set(t);
    requestAnimationFrame(function s(now){const q=clamp((now-t0)/350,0,1),z=1-(1-q)**3;set(q==1?t:f.map((v,i)=>v+(t[i]-v)*z));if(q<1)requestAnimationFrame(s)})});
  draw()}

// about: text lights up, timeline fills
const lead=$('.lead');
if(lead&&!calm){const ws=lead.textContent.split(' ');lead.textContent='';const sp=ws.map(w=>{const s=document.createElement('span');s.textContent=w+' ';lead.append(s);return s}),J=$('.jobs'),js=$$('.job');
  jobs.add(()=>{const r=lead.getBoundingClientRect();if(r.top<innerHeight*1.1&&r.bottom>-innerHeight){const p=clamp((innerHeight*.9-r.top)/(innerHeight*.42),0,1);sp.forEach((s,i)=>s.classList.toggle('on',i<p*sp.length))}
    const q=J.getBoundingClientRect();if(q.top<innerHeight&&q.bottom>-innerHeight){const p=clamp((innerHeight*.74-q.top)/q.height,0,1);J.style.setProperty('--p',p);js.forEach(j=>j.classList.toggle('on',j.offsetTop<=p*q.height))}})}
else $$('.job').forEach(j=>j.classList.add('on'));

// tools: drop in, push and throw
const pit=$('.pit');
if(pit&&calm)pit.classList.add('still');
if(pit&&!calm){
  const el=$$('.tl',pit),B=[];let W=0,H=0,go=false,vis=false,grab=null,gx=0,gy=0,px=-999,py=-999,speed=0;
  const size=()=>{W=pit.clientWidth;H=pit.clientHeight;const d=clamp(W*.098,62,132);el.forEach((n,i)=>{const r=d/2*(n.classList.contains('ad')?1.12:.94);n.style.setProperty('--d',r*2+'px');if(!B[i])B[i]={n,r,x:r+Math.random()*(W-2*r),y:-r-i*d*.55,vx:(Math.random()-.5)*160,vy:0,a:(Math.random()-.5)*.8};B[i].r=r;B[i].x=clamp(B[i].x,r,W-r)})};
  const paint=()=>B.forEach(b=>b.n.style.transform=`translate(${b.x-b.r}px,${b.y-b.r}px) rotate(${b.a}rad)`);
  size();addEventListener('resize',size);paint();
  new IntersectionObserver(e=>{const l=e[e.length-1];vis=l.isIntersecting;if(l.intersectionRatio>.25)go=true},{threshold:[0,.3]}).observe(pit);
  pit.addEventListener('pointermove',e=>{const r=pit.getBoundingClientRect(),ox=px,oy=py;px=e.clientX-r.left;py=e.clientY-r.top;if(ox>-900)speed=Math.max(speed,Math.hypot(px-ox,py-oy));if(grab){gx=px;gy=py}});pit.addEventListener('pointerleave',()=>px=-999);
  el.forEach((n,i)=>{const up=()=>grab=null;n.addEventListener('pointerdown',e=>{const r=pit.getBoundingClientRect();if(e.pointerType=='touch'){px=-999;B[i].vy=-900;B[i].vx=(Math.random()-.5)*700;return}n.setPointerCapture(e.pointerId);grab=B[i];gx=e.clientX-r.left;gy=e.clientY-r.top});n.addEventListener('pointerup',up);n.addEventListener('pointercancel',up)});
  jobs.add(d=>{if(!go||!vis)return;speed*=.85;const st=3,h=d/1000/st;
    for(let s=0;s<st;s++){
      for(const b of B){
        if(b==grab){b.vx=(gx-b.x)*16;b.vy=(gy-b.y)*16}
        else{b.vy+=1900*h;if(rich&&!grab&&speed>9){const dx=b.x-px,dy=b.y-py,l=Math.hypot(dx,dy)||1,R=b.r+34;if(l<R){b.vx+=dx/l*(R-l)*1100*h;b.vy+=dy/l*(R-l)*1100*h}}}
        b.vx*=.998;b.x+=b.vx*h;b.y+=b.vy*h;
        if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx)*.5}if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx)*.5}
        if(b.y>H-b.r){b.y=H-b.r;b.vy=Math.abs(b.vy)<60?0:-Math.abs(b.vy)*.42;b.vx*=.985}if(b.y<b.r&&b.vy<0&&b.y>-b.r){b.y=b.r;b.vy*=-.4}}
      for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const a=B[i],b=B[j],dx=b.x-a.x,dy=b.y-a.y,R=a.r+b.r,q=dx*dx+dy*dy;
        if(q<R*R&&q){const l=Math.sqrt(q),nx=dx/l,ny=dy/l,o=(R-l)/2;a.x-=nx*o;a.y-=ny*o;b.x+=nx*o;b.y+=ny*o;const v=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(v<0){const k=-v*.68;a.vx-=nx*k;a.vy-=ny*k;b.vx+=nx*k;b.vy+=ny*k}}}}
    for(const b of B){b.x=clamp(b.x,b.r,W-b.r);b.y=Math.min(b.y,H-b.r);b.a+=b.vx*d/1000/b.r*.5;b.a-=b.a*.02}paint()})}

// copy the email
$$('[data-copy]').forEach(b=>b.onclick=()=>navigator.clipboard.writeText(b.dataset.copy).then(()=>{const t='Copy email';b.textContent='Email copied';setTimeout(()=>b.textContent=t,1800)}).catch(()=>location.href='mailto:'+b.dataset.copy));

// gentle entrance for what is below the fold
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);setTimeout(()=>e.target.classList.remove('rv','in'),900)}}),{rootMargin:'0px 0px 6% 0px'});
  $$('.s>h2,.cat,.grid .card,.wp section h2').forEach(e=>{if(e.getBoundingClientRect().top>innerHeight){e.classList.add('rv');io.observe(e)}})}

// cards and viewer
const cards=$$('.card'),box=$('#box'),stage=$('.stage');let at=0,reelBtn=null;
function start(c){const v=$('video',c);if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(()=>c.classList.add('on')).catch(()=>{})}
function stop(c){const v=$('video',c);if(!v)return;c.classList.remove('on');v.pause()}
if(!calm){const g=$$('.grid .card');
  if(fine)g.forEach(c=>{c.addEventListener('pointerenter',()=>start(c));c.addEventListener('pointerleave',()=>stop(c));c.addEventListener('focus',()=>start(c));c.addEventListener('blur',()=>stop(c))});
  else{const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start(e.target):stop(e.target)),{rootMargin:'-30% 0px -30% 0px'});g.filter(c=>c.dataset.video!==undefined).forEach(c=>io.observe(c))}}
function open(t,s,m){stage.textContent='';stage.append(m);$('.bar strong').textContent=t;$('.bar span').textContent=s;if(!box.open){box.showModal();root.style.overflow='hidden';const c=$('#cur');c&&c.classList.remove('in')}}
const film=(src,poster,tall)=>Object.assign(document.createElement('video'),{src,controls:true,playsInline:true,autoplay:true,poster,className:tall?'t':'w'});
function show(i){at=(i+cards.length)%cards.length;const c=cards[at];reelBtn=null;cards.forEach(stop);let m;
  if(c.dataset.video!==undefined)m=film(c.href,$('img',c).src,c.dataset.tall);else{m=new Image;m.src=c.href;m.alt=$('img',c).alt}
  open(c.dataset.title,c.dataset.sub,m);$$('[data-go]').forEach(b=>b.hidden=false);history.replaceState(null,'','#'+c.id)}
cards.forEach((c,i)=>c.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();show(i)}));
const rb=$('.reel button');
if(rb)rb.onclick=()=>{const v=$('video',rb);reelBtn=rb;v.pause();open('Showreel 2026','Amit Kumar',film(v.currentSrc||v.src,v.poster,0));$$('[data-go]').forEach(b=>b.hidden=true)};
box.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g)show(at+ +g.dataset.go);else if(e.target.closest('[data-close]')||e.target===stage)box.close()});
box.addEventListener('close',()=>{stage.textContent='';root.style.overflow='';
  if(reelBtn){if(!calm)$('video',reelBtn).play().catch(()=>{});reelBtn.focus({preventScroll:true});return}
  history.replaceState(null,'',location.pathname);const c=cards[at];c.focus({preventScroll:true});if(!c.closest('.strip'))c.scrollIntoView({block:'nearest'});else if(!calm)start(c)});
document.addEventListener('keydown',e=>{if(!box.open||reelBtn||e.target.tagName==='VIDEO')return;if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)});
const hi=cards.findIndex(c=>'#'+c.id===location.hash);if(hi>-1)show(hi);
})();
