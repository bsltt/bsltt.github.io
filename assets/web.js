import {filas} from './grilla.js';import {abrirVisor} from './visor.js';
const $=(q,e=document)=>e.querySelector(q),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
let D,locales={},ola=()=>{};
const TAM={s:560,m:1200,l:2400};
export const ruta=(id,t,ext)=>{const r=`art/${id}-${t}.${ext}`;return locales[r]||r};
const anchos=o=>Object.entries(TAM).map(([t,m])=>`${ruta(o.id,t,o.ext)} ${Math.round(o.w*Math.min(1,m/Math.max(o.w,o.h)))}w`).join(',');
const imagen=(o,px,alt)=>{const i=new Image;i.alt=alt;i.loading='lazy';i.decoding='async';i.sizes=px+'px';i.srcset=anchos(o);i.src=ruta(o.id,'m',o.ext);const y=()=>i.classList.add('ya');i.complete&&i.naturalWidth?y():i.addEventListener('load',y,{once:true});return i};

async function datos(){
 if(new URLSearchParams(location.search).has('borrador')){const b=await (await import('./borrador.js')).leer().catch(()=>0);
  if(b){for(const [r,f] of Object.entries(b.archivos))locales[r]=URL.createObjectURL(f);const a=el('a','borrador','Vista previa. Volver a editar');a.href='editar/';document.body.append(a);return b.data}}
 return (await fetch('data.json',{cache:'no-cache'})).json()}

const vista=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.remove('espera');vista.unobserve(e.target)}},{rootMargin:'0px 0px -8% 0px'});

function pieza(o,px,i,lista){const f=el('figure','pieza');f.style.setProperty('--r',o.w/o.h);f.style.setProperty('--d',i*.09+'s');
 const m=el('button','marco');m.style.background=o.c||'#ddd';m.setAttribute('aria-label',`Ver ${o.titulo||'dibujo'} en grande`);m.append(imagen(o,px,''));m.dataset.id=o.id;m.onclick=()=>abrirVisor(lista,lista.indexOf(o),id=>$(`.marco[data-id="${CSS.escape(id)}"]`),ruta);
 const p=el('figcaption','pie');if(o.titulo)p.append(el('h3','',o.titulo));if(o.desc)p.append(el('p','',o.desc));f.append(m,p);return f}

function telon(o,lista){const w=el('div','antes'),t=el('div','telon');t.style.setProperty('--r',o.w/o.h);t.dataset.id=o.id;
 const px=Math.min(innerWidth,700),a=imagen({...o,id:o.antes,ext:o.antesExt||o.ext},px,`${o.titulo}, a lápiz`),b=imagen(o,px,`${o.titulo}, a color`);b.classList.add('arriba');
 const r=el('input');Object.assign(r,{type:'range',min:0,max:100,value:50});r.setAttribute('aria-label','Pasar del lápiz al color');t.append(a,b,el('i'),r);
 let p=50,m=50,v=0,on=0;const paso=()=>{v=calma?m-p:v*.72+(m-p)*.12;p+=v;t.style.setProperty('--p',p+'%');if(Math.abs(v)>.02||Math.abs(m-p)>.02)requestAnimationFrame(paso);else on=0};
 const ir=x=>{m=Math.max(0,Math.min(100,x));r.value=m;if(!on){on=1;requestAnimationFrame(paso)}};r.oninput=()=>ir(+r.value);
 const de=e=>{const c=t.getBoundingClientRect();ir((e.clientX-c.left)/c.width*100)};
 t.onpointerdown=e=>{if(e.button)return;t.setPointerCapture(e.pointerId);t.classList.add('toma');de(e)};t.onpointermove=e=>t.classList.contains('toma')&&de(e);t.onpointerup=t.onpointercancel=()=>t.classList.remove('toma');
 // se presenta solo la primera vez que aparece
 if(!calma)new IntersectionObserver((es,ob)=>{if(es[0].isIntersecting){ob.disconnect();ir(82);setTimeout(()=>t.classList.contains('toma')||ir(22),750);setTimeout(()=>t.classList.contains('toma')||ir(50),1600)}},{threshold:.5}).observe(t);
 const c=el('div');c.append(el('h3','',o.titulo),el('p','',o.desc));const z=el('button','boton','Ver en grande');z.onclick=()=>abrirVisor(lista,lista.indexOf(o),id=>$(`.telon[data-id="${CSS.escape(id)}"],.marco[data-id="${CSS.escape(id)}"]`),ruta);c.append(z);w.append(t,c);return w}

function acomodar(caja,lista,primera){const W=caja.clientWidth;if(!W||caja._w===W)return;caja._w=W;
 const hueco=Math.max(10,Math.min(24,innerWidth*.015)),meta=W<560?W*.62:Math.min(W*.345,innerHeight*.66);
 const frag=document.createDocumentFragment();let grupo=[];
 const soltar=()=>{if(!grupo.length)return;const rs=grupo.map(o=>o.w/o.h);for(const [a,b] of filas(rs,W,meta,hueco)){const f=el('div','fila'),s=rs.slice(a,b).reduce((x,y)=>x+y),h=(W-hueco*(b-a-1))/s;
   // una pieza sola y alta no debe comerse la pantalla
   if(b-a===1&&h>innerHeight*.95&&W>=560){f.style.maxWidth=innerHeight*.95*rs[a]+'px'}
   grupo.slice(a,b).forEach((o,i)=>{const p=pieza(o,Math.ceil(h*o.w/o.h),i,lista);if(primera&&!calma){p.classList.add('espera');vista.observe(p)}f.append(p)});frag.append(f)}grupo=[]};
 for(const o of lista)if(o.antes||o.grande){soltar();if(o.antes)frag.append(telon(o,lista));else{grupo=[o];soltar()}}else grupo.push(o);soltar();caja.replaceChildren(frag)}

function secciones(){const zona=$('#obras'),menu=$('.nav-l'),cajas=[];
 for(const s of D.secciones){const lista=D.obras.filter(o=>o.sec===s.id&&!o.oculta);if(!lista.length)continue;
  const n=el('section','sec '+(s.tema==='negro'?'negro':'claro'));n.id=s.id;if(s.tema==='negro')n.append(el('div','rombos a'),el('div','rombos b'));
  const cab=el('button','cab');cab.setAttribute('aria-expanded',!!s.abierta);cab.setAttribute('aria-controls','c-'+s.id);
  const mando=el('span','mando'),as=el('span','asoma');lista.slice(0,innerWidth<560?2:4).forEach((o,i)=>{const im=new Image;im.src=ruta(o.id,'s',o.ext);im.alt='';im.loading='lazy';im.style.setProperty('--i',i);as.append(im)});mando.append(as,el('span','bola'));
  const h=el('h2','',s.titulo);h.append();cab.append(h,mando);
  const caja=el('div','caja'+(s.abierta?'':' cerrada'));caja.id='c-'+s.id;const d=el('div');if(s.texto)d.append(el('p','texto',s.texto));const g=el('div','grilla');d.append(g);caja.append(d);n.append(cab,caja);zona.append(n);
  const poner=x=>{cab.setAttribute('aria-expanded',x);caja.classList.toggle('cerrada',!x)};cab.onclick=()=>poner(cab.getAttribute('aria-expanded')!=='true');
  acomodar(g,lista,true);cajas.push([g,lista]);
  const a=el('a','',s.titulo);a.href='#'+s.id;a.onclick=()=>poner(true);menu.append(a);
  new IntersectionObserver(e=>a.classList.toggle('aqui',e[0].isIntersecting),{rootMargin:'-45% 0px -54% 0px'}).observe(n)}
 let t;new ResizeObserver(()=>{clearTimeout(t);t=setTimeout(()=>cajas.forEach(c=>acomodar(...c)),120)}).observe(zona)}

function portada(){const S=D.sitio,h=$('.nombre');$('.marca').textContent=S.nombre;document.title=S.nombre+', dibujos';h.setAttribute('aria-label',S.nombre);
 [...S.nombre].forEach((c,i)=>{const s=el('span','',c===' '?'\u00a0':c);s.style.setProperty('--i',i);s.ariaHidden='true';h.append(s)});
 $('.intro').textContent=S.intro;$('.pista').textContent=S.pista;$('.sobre').textContent=S.sobre;
 for(const l of S.enlaces||[])if(/^(https?:|mailto:)/i.test(l.url)){const li=el('li'),a=el('a','boton',l.texto);a.href=l.url;a.rel='me noopener';a.target='_blank';li.append(a);$('.enlaces').append(li)}
 const medir=()=>{const W=h.parentElement.clientWidth-2*parseFloat(getComputedStyle(h.parentElement).paddingLeft);const ap=innerHeight<=500&&innerWidth>innerHeight?.55:1;h.style.fontSize='100px';h.style.fontSize=Math.min(100*W*ap/(h.offsetWidth-9),innerHeight*.42)+'px'};
 let aw=0;new ResizeObserver(()=>{if(innerWidth!==aw){aw=innerWidth;medir()}}).observe(raiz);
 const cara=$('.cara'),cab=$('.cabeza'),nz=$('.nariz');
 Promise.all([document.fonts.load('800 100px Anybody'),$('.serio').decode().catch(()=>{})]).then(()=>{medir();requestAnimationFrame(()=>raiz.classList.add('listo'));setTimeout(()=>cara.classList.add('visto'),1100)});
 let t;nz.onclick=()=>{navigator.vibrate?.(12);ola();clearTimeout(t);cara.classList.add('visto','rie');t=setTimeout(()=>cara.classList.remove('rie'),2400);if(calma)return;
  nz.animate([{scale:1},{scale:'1.28 .7',offset:.12},{scale:'.86 1.18',offset:.34},{scale:'1.08 .95',offset:.58},{scale:1}],{duration:720,easing:'ease-out'});
  cab.animate([0,-2.2,2,-1.4,1,-.5,0].map((r,i)=>({transform:`rotate(${r}deg) translateY(${i%2?-1.2:0}%)`})),{duration:900,easing:'ease-in-out'});
  [...h.children].forEach((s,i)=>s.animate([{transform:'none'},{transform:`translateY(-${13+i%3*4}%) rotate(${i%2?4:-4}deg)`,offset:.3},{transform:'translateY(3%)',offset:.62},{transform:'none'}],{duration:620,delay:Math.abs(i-(h.children.length-1)/2)*42,easing:'cubic-bezier(.3,.7,.3,1)'}))};
 // la nariz sigue al puntero, la cabeza un poco menos: da volumen
 if(!calma&&matchMedia('(hover:hover)').matches){let x=0,y=0,mx=0,my=0,on=0;const paso=()=>{x+=(mx-x)*.09;y+=(my-y)*.09;nz.style.transform=`translate(${x*16}px,${y*12}px)`;cab.style.transform=`translate(${x*5}px,${y*4}px)`;if(Math.abs(mx-x)+Math.abs(my-y)>.002)requestAnimationFrame(paso);else on=0};
  $('.portada').addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;if(!on){on=1;requestAnimationFrame(paso)}})}
 new IntersectionObserver(e=>raiz.classList.toggle('bajo',!e[0].isIntersecting),{rootMargin:'-70px 0px 0px'}).observe(h)}

let sy=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-sy)>6){raiz.classList.toggle('baja',y>sy);sy=y}},{passive:true});
function invertir(){const b=$('.invertir'),pon=x=>{raiz.classList.toggle('negativo',x);b.setAttribute('aria-pressed',x);$('meta[name=theme-color]').content=x?'#0d0d0e':'#f1f1f0'};let x=false;try{x=localStorage.negativo==='1'}catch{}pon(x);
 b.onclick=()=>{x=!x;try{localStorage.negativo=x?'1':'0'}catch{}if(calma||!document.startViewTransition)return pon(x);const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy));
  document.startViewTransition(()=>pon(x)).ready.then(()=>raiz.animate({clipPath:[`circle(0 at ${cx}px ${cy}px)`,`circle(${R}px at ${cx}px ${cy}px)`]},{duration:850,easing:'cubic-bezier(.65,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}}

D=await datos();invertir();portada();secciones();
if(!calma)(window.requestIdleCallback||setTimeout)(async()=>{const T=await import('./tinta.js'),cs=D.obras.filter(o=>o.v&&!o.oculta).map(o=>o.v);
 ola=T.gota($('.portada'),$('.nariz'),cs);if(matchMedia('(hover:hover)').matches)T.agua();
 new IntersectionObserver((e,ob)=>{if(e.some(x=>x.isIntersecting)){ob.disconnect();T.pintura($('.cierre'),cs)}},{rootMargin:'600px'}).observe($('.cierre'))});
if(location.hash.length>1)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));
