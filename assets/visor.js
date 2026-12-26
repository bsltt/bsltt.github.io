// Visor con gestos: pellizcar, doble toque, rueda, arrastre con inercia, deslizar para pasar o cerrar.
const ICO={x:'M6 6l12 12M18 6 6 18',a:'m14.5 5-7 7 7 7',d:'m9.5 5 7 7-7 7',mas:'M12 6v12M6 12h12',menos:'M6 12h12',comp:'M12 15V4M7.5 8 12 3.5 16.5 8M5 13v7h14v-7'};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,lim=(x,a,b)=>Math.max(a,Math.min(b,x)),goma=(d,t)=>d*t*.5/(t+Math.abs(d)*.5);
export function abrirVisor(lista,i,origen,ruta,{t,pie:datos,compartir}){
 const v=document.createElement('div');v.className='visor';v.tabIndex=-1;v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');
 const mk=(t,c)=>{const n=document.createElement(t);n.className=c;return n},fondo=mk('div','fondo'),hoja=mk('div','hoja'),pie=mk('div','vi-pie vi-ui'),tx=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p'),fe=document.createElement('time'),cs=mk('div','vi-c');
 const bt=(k,n,f,c='')=>{const b=mk('button',c);b.ariaLabel=n;b.title=n;b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;b.onclick=f;return b};
 tx.append(h,fe,p);cs.append(bt('comp',t('compartir'),()=>compartir(o)),bt('a',t('anterior'),()=>pasar(-1),'flecha'),bt('menos',t('alejar'),()=>zoom(1/1.8)),bt('mas',t('acercar'),()=>zoom(1.8)),bt('d',t('siguiente'),()=>pasar(1),'flecha'));pie.append(tx,cs);
 const equis=bt('x',t('cerrar'),()=>cerrar(),'vi-x vi-ui');v.append(fondo,hoja,equis,pie);document.body.append(v);document.body.classList.add('quieto');
 const antes=document.activeElement,fuera=[...document.body.children].filter(e=>e!==v);fuera.forEach(e=>e.inert=true);v.focus({preventScroll:true});
 // hoja = tamaño encajado (bw x bh); c = estado actual, m = meta
 let o,bw,bh,W,H,maxS,c={x:0,y:0,s:1},m={x:0,y:0,s:1},vel={x:0,y:0,s:0},f=0,fm=1,run=0,k=.16,muerto=0,tras=null,ult=0;
 const caja=()=>{W=v.clientWidth;H=v.clientHeight;const mb=W<720?92:96,mt=W<720?68:24,q=Math.min(W/o.w,(H-mb-mt)/o.h);bw=o.w*q;bh=o.h*q;hoja.style.width=bw+'px';hoja.style.height=bh+'px';maxS=Math.max(3,o.w/bw*1.5);casa.x=(W-bw)/2;casa.y=mt+(H-mb-mt-bh)/2};const casa={x:0,y:0};
 const pinta=()=>{hoja.style.transform=`translate3d(${c.x}px,${c.y}px,0) scale(${c.s})`;fondo.style.opacity=f};
 const paso=t=>{if(muerto)return;const dt=Math.max(.1,Math.min(3,(t-ult)/16.67||1));ult=t;const a=1-Math.pow(1-k,dt);c.x+=(m.x-c.x)*a;c.y+=(m.y-c.y)*a;c.s*=Math.pow(m.s/c.s,a);f+=(fm-f)*(1-Math.pow(.84,dt));
  if(Math.abs(m.x-c.x)+Math.abs(m.y-c.y)<.08&&Math.abs(m.s/c.s-1)<.0004&&Math.abs(fm-f)<.004){Object.assign(c,m);f=fm;pinta();run=0;const q=tras;tras=null;q?.();return}pinta();requestAnimationFrame(paso)};
 const anda=(q=.16)=>{k=calma?1:q;if(!run){run=1;ult=performance.now();requestAnimationFrame(paso)}};
 const topes=s=>{const w=bw*s,h2=bh*s;return{x0:w>W?W-w:(W-w)/2,x1:w>W?0:(W-w)/2,y0:h2>H?H-h2:s<=1.01?casa.y:(H-h2)/2,y1:h2>H?0:s<=1.01?casa.y:(H-h2)/2}};
 const encaja=()=>{m.s=lim(m.s,1,maxS);const t=topes(m.s);m.x=lim(m.x,t.x0,t.x1);m.y=lim(m.y,t.y0,t.y1);v.classList.toggle('limpio',m.s>1.05)};
 const zoomEn=(px,py,s,q)=>{s=lim(s,1,maxS);const r=s/m.s;m.x=px-(px-m.x)*r;m.y=py-(py-m.y)*r;m.s=s;encaja();nitida();anda(q)};
 const zoom=r=>zoomEn(W/2,H/2,m.s*r,.14);
 let hi;const nitida=()=>{if(hi||o.video||m.s<1.05&&bw*devicePixelRatio<1300)return;hi=new Image;const q=o;hi.src=ruta(o.id,'l',o.ext);const im=hi;im.decode().then(()=>q===o&&hoja.append(im)).catch(()=>{})};
 const poner=()=>{o=lista[i];const q=datos(o),nom=q.titulo||t('dibujo');hi=null;caja();hoja.replaceChildren();hoja.style.background=o.c||'#222';const im=new Image,mini=new Image;mini.src=ruta(o.id,'s',o.ext);im.src=ruta(o.id,'m',o.ext);mini.alt='';im.alt=nom;hoja.append(mini);im.decode().then(()=>hoja.contains(mini)&&hoja.insertBefore(im,mini.nextSibling)).catch(()=>hoja.insertBefore(im,hoja.querySelector('video')));
  h.textContent=q.titulo;p.textContent=q.desc;fe.textContent=q.fecha;v.setAttribute('aria-label',nom);if(o.video){const w=document.createElement('video');Object.assign(w,{muted:true,loop:true,playsInline:true,autoplay:true,src:ruta(o.id,'v',o.video)});w.onplaying=()=>w.classList.add('ya');hoja.append(w);w.play().catch(()=>{})}vel={x:0,y:0};nitida();
  for(const d of[1,-1]){const n=lista[(i+d+lista.length)%lista.length];new Image().src=ruta(n.id,'m',n.ext)}};
 const desde=()=>{const e=origen(o.id);if(!e||!e.offsetWidth)return null;const r=e.getBoundingClientRect();return r.bottom<0||r.top>H||r.right<0||r.left>W||e.closest('.cerrada')?null:{x:r.left,y:r.top,s:r.width/bw}};
 let tapado;const tapar=()=>{if(tapado)tapado.style.visibility='';tapado=origen(o.id);if(tapado)tapado.style.visibility='hidden'};
 const centro=()=>({x:casa.x,y:casa.y,s:1});
 function pasar(d){if(lista.length<2||tras||cerrando)return;fm=1;m={x:d>0?-bw-60:W+60,y:m.s>1?c.y:casa.y,s:m.s};v.classList.remove('limpio');tras=()=>{i=(i+d+lista.length)%lista.length;poner();tapar();c={x:d>0?W+40:-bw-40,y:casa.y,s:1};m=centro();pinta();anda(.17)};anda(.3)}
 let cerrando=0;function cerrar(atras){if(cerrando)return;cerrando=1;removeEventListener('popstate',pop);if(!atras&&history.state?.visor)history.back();v.classList.remove('dentro');
  const e=origen(o.id);if(e){const r=e.getBoundingClientRect();if(!e.closest('.cerrada')&&(r.bottom<60||r.top>H-60||r.right<60||r.left>W-60))e.scrollIntoView({block:'center',inline:'center',behavior:'instant'})}
  m=desde()||{x:casa.x,y:H+40,s:.9};fm=0;tras=()=>{muerto=1;ro.disconnect();if(tapado)tapado.style.visibility='';v.remove();document.body.classList.remove('quieto');fuera.forEach(e=>e.inert=false);(origen(o.id)||antes)?.focus?.({preventScroll:true})};anda(.2)}
 const pop=()=>cerrar(true);
 // gestos
 const pts=new Map;let g,mov=0,eje='',t0=0,toque=0,tp,rastro=[];
 const inicio=()=>{const a=[...pts.values()];g=a.length>1?{d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),px:(a[0].x+a[1].x)/2,py:(a[0].y+a[1].y)/2,x:c.x,y:c.y,s:c.s}:{px:a[0].x,py:a[0].y,x:c.x,y:c.y,s:c.s};m={...c};rastro=[]};
 v.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button||cerrando||tras)return;v.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){mov=0;eje='';t0=e.timeStamp}else mov=99;inicio();v.classList.add('agarra')});
 v.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=[...pts.values()];
  if(a.length>1){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),px=(a[0].x+a[1].x)/2,py=(a[0].y+a[1].y)/2;let s=g.s*d/g.d;s=s<1?1-goma(1-s,.5):s>maxS?maxS*(1+goma(s/maxS-1,.5)):s;const r=s/g.s;m={s,x:px-(g.px-g.x)*r,y:py-(g.py-g.y)*r};v.classList.toggle('limpio',s>1.05);nitida();anda(.55);return}
  let dx=e.clientX-g.px,dy=e.clientY-g.py;mov=Math.max(mov,Math.hypot(dx,dy));if(mov<6)return;rastro.push({x:e.clientX,y:e.clientY,t:e.timeStamp});if(rastro.length>6)rastro.shift();
  if(g.s>1.02){const t=topes(g.s);let x=g.x+dx,y=g.y+dy;x=x<t.x0?t.x0+goma(x-t.x0,W):x>t.x1?t.x1+goma(x-t.x1,W):x;y=y<t.y0?t.y0+goma(y-t.y0,H):y>t.y1?t.y1+goma(y-t.y1,H):y;m={s:g.s,x,y}}
  else{eje||=Math.abs(dx)>Math.abs(dy)?'x':'y';if(eje==='x')m={s:1,x:casa.x+(lista.length>1?dx:goma(dx,W)),y:casa.y};else{const q=1-Math.min(.35,Math.abs(dy)/H*.5);m={s:q,x:g.px+dx-(g.px-casa.x)*q,y:g.py+dy-(g.py-casa.y)*q};fm=1-Math.min(.75,Math.abs(dy)/H*1.6)}}
  anda(.6)});
 const suelta=e=>{if(!pts.delete(e.pointerId))return;if(pts.size){inicio();return}v.classList.remove('agarra');
  const a=rastro[0],b=rastro.at(-1),dt=a&&e.timeStamp-b.t<70?Math.max(8,b.t-a.t):0,vx=dt?(b.x-a.x)/dt:0,vy=dt?(b.y-a.y)/dt:0;fm=1;
  if(mov<6&&e.type==='pointerup'){const n=e.timeStamp;if(n-toque<300&&Math.hypot(e.clientX-tp.x,e.clientY-tp.y)<30){toque=0;c.s>1.05?(m=centro(),encaja(),anda(.15)):zoomEn(e.clientX,e.clientY,Math.min(maxS,Math.max(2.4,H/bh)),.15)}
   else{toque=n;tp={x:e.clientX,y:e.clientY};const q=hoja.getBoundingClientRect();if(tp.x<q.left||tp.x>q.right||tp.y<q.top||tp.y>q.bottom)cerrar();else if(m.s>1.05)v.classList.toggle('limpio')}return}
  if(eje==='x'){const dx=c.x-casa.x;if(lista.length>1&&(Math.abs(dx)>W*.24||Math.abs(vx)>.45)&&Math.sign(vx||dx)===Math.sign(dx))return pasar(dx<0?1:-1);m=centro();return anda(.18)}
  if(eje==='y'){if(Math.abs(e.clientY-g.py)>H*.16||Math.abs(vy)>.7)return cerrar();m=centro();return anda(.18)}
  m.x+=vx*190;m.y+=vy*190;if(m.s<1.04)m=centro();encaja();anda(.11)};
 v.addEventListener('pointerup',suelta);v.addEventListener('pointercancel',suelta);
 v.addEventListener('wheel',e=>{e.preventDefault();if(cerrando||tras)return;if(!e.ctrlKey&&m.s>1.02&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){m.x-=e.deltaX;encaja();return anda(.3)}zoomEn(e.clientX,e.clientY,m.s*Math.exp(-lim(e.deltaY*(e.deltaMode?18:1),-240,240)*(e.ctrlKey?.01:.0022)),.2)},{passive:false});
 v.addEventListener('keydown',e=>{const a={Escape:()=>cerrar(),ArrowRight:()=>pasar(1),ArrowLeft:()=>pasar(-1),'+':()=>zoom(1.6),'=':()=>zoom(1.6),'-':()=>zoom(1/1.6),'0':()=>{m=centro();encaja();anda()}}[e.key];if(a){e.preventDefault();a()}
  if(e.key==='Tab'){const b=[...v.querySelectorAll('button')].filter(x=>x.offsetWidth),n=b.indexOf(document.activeElement);e.preventDefault();b[(n+(e.shiftKey?-1:1)+b.length)%b.length].focus()}});
 const ro=new ResizeObserver(()=>{if(cerrando||v.clientWidth===W&&v.clientHeight===H)return;caja();m=centro();encaja();anda(.4)});
 poner();c=desde()||{x:casa.x,y:casa.y+60,s:.96};m=centro();pinta();tapar();ro.observe(v);history.pushState({visor:1},'');addEventListener('popstate',pop);requestAnimationFrame(()=>v.classList.add('dentro'));anda(.17)}
