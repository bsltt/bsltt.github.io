import {filas} from './grilla.js';import {abrirVisor} from './visor.js';
const $=(q,e=document)=>e.querySelector(q),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
let D,locales={},ola=()=>{},L='es',textos=[];
// textos de la interfaz; lo que escribe el artista vive en data.json (campo y campo_en)
const T={es:{dibujos:'dibujos',saltar:'Ir a los dibujos',menu:'Secciones',invertir:'Invertir colores',nariz:'Apretar la nariz de Enri',enri:'Enri, un bufón de nariz negra, mirándote sin ganas',ver:'Ver en grande',verX:x=>`Ver ${x||'dibujo'} en grande`,lapiz:'a lápiz',color:'a color',telon:'Pasar del lápiz al color',mejor:'Lo mejor',fecha:'Por fecha',orden:'Orden',antes:'o antes',nada:'Sin fecha',otro:'Read in English',ab:'EN',borrador:'Vista previa. Volver a editar',anterior:'Anterior',siguiente:'Siguiente',alejar:'Alejar',acercar:'Acercar',cerrar:'Cerrar',dibujo:'Dibujo',sint:'Sin título',proceso:'Sin terminar',compartir:'Compartir',copiado:'Enlace copiado',pausa:'Pausar el aviso'},
 en:{dibujos:'drawings',saltar:'Skip to the drawings',menu:'Sections',invertir:'Invert colors',nariz:"Squeeze Enri's nose",enri:'Enri, a jester with a round black nose, looking at you, unimpressed',ver:'View larger',verX:x=>`View ${x||'drawing'} larger`,lapiz:'in pencil',color:'in color',telon:'Slide from pencil to color',mejor:'The best',fecha:'By date',orden:'Order',antes:'or earlier',nada:'No date',otro:'Leer en español',ab:'ES',borrador:'Preview. Back to editing',anterior:'Previous',siguiente:'Next',alejar:'Zoom out',acercar:'Zoom in',cerrar:'Close',dibujo:'Drawing',sint:'Untitled',proceso:'Unfinished',compartir:'Share',copiado:'Link copied',pausa:'Pause the banner'}};
const t=(k,...a)=>typeof T[L][k]==='function'?T[L][k](...a):T[L][k],tx=(o,k)=>L==='en'&&o[k+'_en']||o[k]||'';
const di=(n,f)=>{textos.push([n,f]);f(n);return n},letra=(e,c,f)=>di(el(e,c),n=>n.textContent=f());
const mes=(o,m='short')=>{if(!/^\d{4}(-\d\d)?$/.test(o.fecha||''))return'';const [a,b]=o.fecha.split('-'),x=b?new Intl.DateTimeFormat(L,{month:m,year:'numeric'}).format(new Date(a,b-1,2)).replace(' de ',' ').replace('.',''):a;return o.aprox?`${x} ${t('antes')}`:x};
const conPie=o=>({titulo:tx(o,'titulo'),desc:tx(o,'desc'),fecha:[mes(o),o.proceso&&t('proceso')].filter(Boolean).join(', ')});
const TAM={s:560,m:1200,l:2400};
export const ruta=(id,t,ext)=>{const r=`art/${id}-${t}.${ext}`;return locales[r]||r};
const anchos=o=>Object.entries(TAM).map(([t,m])=>`${ruta(o.id,t,o.ext)} ${Math.round(o.w*Math.min(1,m/Math.max(o.w,o.h)))}w`).join(',');
const imagen=(o,px,alt)=>{const i=new Image;i.alt=alt;i.loading='lazy';i.decoding='async';i.sizes=px+'px';i.srcset=anchos(o);i.src=ruta(o.id,'m',o.ext);const y=()=>i.classList.add('ya');i.complete&&i.naturalWidth?y():i.addEventListener('load',y,{once:true});return i};

async function datos(){
 if(new URLSearchParams(location.search).has('borrador')){const b=await (await import('./borrador.js')).leer().catch(()=>0);
  if(b){for(const [r,f] of Object.entries(b.archivos))locales[r]=URL.createObjectURL(f);const a=el('a','borrador');a.href='editar/';di(a,n=>n.textContent=t('borrador'));document.body.append(a);return b.data}}
 return (await fetch('data.json',/[?&]borrador/.test(location.search)?{cache:'reload'}:{})).json()}

const vista=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const n=e.target;n.classList.remove('espera');vista.unobserve(n);setTimeout(()=>n.classList.remove('entra'),2200)}},{rootMargin:'0px 0px -8% 0px'});

// los videos solo cargan y corren cuando se ven
const cine=new IntersectionObserver(es=>{for(const {target:v,isIntersecting:x} of es){if(x){v.src||=ruta(v.dataset.o,'v',v.dataset.e);v.play().catch(()=>{})}else v.pause()}},{threshold:.2});
const video=o=>{const v=el('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none',disablePictureInPicture:true});v.ariaHidden='true';v.tabIndex=-1;v.dataset.o=o.id;v.dataset.e=o.video;v.addEventListener('playing',()=>v.classList.add('ya'),{once:true});cine.observe(v);return v};
const ver=(lista,o)=>abrirVisor(lista,lista.indexOf(o),id=>$(`#obras .telon[data-id="${CSS.escape(id)}"],#obras .marco[data-id="${CSS.escape(id)}"]`),ruta,{t,pie:conPie,compartir});
// en el teléfono abre el menú de compartir; en compu copia el enlace
let tv;async function compartir(o){const url=location.origin+location.pathname+(o?.id?'?d='+encodeURIComponent(o.id):''),title=[tx(o||{},'titulo'),D.sitio.nombre].filter(Boolean).join(', ');
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,url})}catch{}return}
 try{await navigator.clipboard.writeText(url)}catch{return prompt(t('compartir'),url)}const v=$('.voz');document.body.append(v);v.textContent=t('copiado');v.classList.add('si');clearTimeout(tv);tv=setTimeout(()=>v.classList.remove('si'),2200)}
function pieza(o,px,i,lista,mini){const f=el('figure','pieza');f.style.setProperty('--r',o.w/o.h);f.style.setProperty('--d',i*.09+'s');
 const m=el('button','marco');m.style.background=o.c||'#ddd';di(m,n=>n.setAttribute('aria-label',t('verX',tx(o,'titulo'))));m.append(imagen(o,px,''));if(o.video&&!calma)m.append(video(o));m.dataset.id=o.id;m.onclick=()=>ver(lista,o);if(mini){f.append(m);return f}
 const p=el('figcaption','pie');const l=el('div','linea');l.append(letra('h3',o.titulo?'':'sint',()=>tx(o,'titulo')||t('sint')));if(o.proceso)l.append(letra('span','proceso',()=>t('proceso')));if(o.fecha)l.append(letra('time','',()=>mes(o)));p.append(l);if(o.desc)p.append(letra('p','',()=>tx(o,'desc')));f.append(m,p);return f}

const t_=t;
function telon(o,lista){const w=el('div','antes'),t=el('div','telon');t.style.setProperty('--r',o.w/o.h);t.dataset.id=o.id;
 const px=Math.min(innerWidth,700),a=di(imagen({...o,id:o.antes,ext:o.antesExt||o.ext},px,''),n=>n.alt=`${tx(o,'titulo')}, ${t_('lapiz')}`),b=di(imagen(o,px,''),n=>n.alt=`${tx(o,'titulo')}, ${t_('color')}`);b.classList.add('arriba');
 const r=el('input');Object.assign(r,{type:'range',min:0,max:100,value:50});di(r,n=>n.setAttribute('aria-label',t_('telon')));t.append(a,b,el('i'),r);
 let p=50,m=50,v=0,on=0;const paso=()=>{v=calma?m-p:v*.72+(m-p)*.12;p+=v;t.style.setProperty('--p',p+'%');if(Math.abs(v)>.02||Math.abs(m-p)>.02)requestAnimationFrame(paso);else on=0};
 const ir=x=>{m=Math.max(0,Math.min(100,x));r.value=m;if(!on){on=1;requestAnimationFrame(paso)}};r.oninput=()=>ir(+r.value);
 const de=e=>{const c=t.getBoundingClientRect();ir((e.clientX-c.left)/c.width*100)};
 // con el dedo espera a ver si vas de lado: pasar por encima al bajar no lo mueve
 let ix=null;t.onpointerdown=e=>{if(e.button)return;t.setPointerCapture(e.pointerId);ix=e.clientX;if(e.pointerType==='mouse'){t.classList.add('toma');de(e)}};t.onpointermove=e=>{if(ix===null)return;if(Math.abs(e.clientX-ix)>5)t.classList.add('toma');if(t.classList.contains('toma'))de(e)};t.onpointerup=e=>{if(ix!==null)de(e);ix=null;t.classList.remove('toma')};t.onpointercancel=()=>{ix=null;t.classList.remove('toma')};
 // se presenta solo la primera vez que aparece
 if(!calma)new IntersectionObserver((es,ob)=>{if(es[0].isIntersecting){ob.disconnect();ir(82);setTimeout(()=>t.classList.contains('toma')||ir(22),750);setTimeout(()=>t.classList.contains('toma')||ir(50),1600)}},{threshold:.5}).observe(t);
 const c=el('div');c.append(letra('h3','',()=>tx(o,'titulo')||t_('sint')));if(o.fecha)c.append(letra('time','',()=>mes(o)));if(o.desc)c.append(letra('p','',()=>tx(o,'desc')));const z=letra('button','boton',()=>t_('ver'));z.onclick=()=>ver(lista,o);c.append(z);w.append(t,c);return w}

function acomodar(caja,lista,mini,primera){const W=caja.clientWidth;if(!W||caja._w===W)return;caja._w=W;
 const hueco=mini?10:Math.max(10,Math.min(24,innerWidth*.015)),meta=mini?W<560?W*.3:Math.max(150,W*.14):W<560?W*.62:Math.min(W*.345,innerHeight*.66);
 const frag=document.createDocumentFragment();let grupo=[];
 const soltar=()=>{if(!grupo.length)return;const rs=grupo.map(o=>o.w/o.h);for(const [a,b] of filas(rs,W,meta,hueco,mini?70:150,mini?9:5)){const f=el('div','fila'),s=rs.slice(a,b).reduce((x,y)=>x+y),h=(W-hueco*(b-a-1))/s;
   // una pieza sola y alta no debe comerse la pantalla
   if(b-a===1&&h>innerHeight*.95&&W>=560){f.style.maxWidth=innerHeight*.95*rs[a]+'px'}
   grupo.slice(a,b).forEach((o,i)=>{const p=pieza(o,Math.ceil(h*o.w/o.h),i,lista,mini);if(primera&&!calma){p.classList.add('espera','entra');vista.observe(p)}f.append(p)});frag.append(f)}grupo=[]};
 for(const o of lista)if(!mini&&(o.antes||o.grande)){soltar();if(o.antes)frag.append(telon(o,lista));else{grupo=[o];soltar()}}else grupo.push(o);soltar();caja.replaceChildren(frag)}

let cajas=[],espia=[],modo='mejor',abrir={};
// por fecha: un grupo por mes, lo nuevo arriba; lo aproximado y lo que no tiene fecha al final
function meses(){const g=new Map,sin=new Set(D.secciones.filter(s=>s.cajon).map(s=>s.id));for(const o of D.obras){if(o.oculta||sin.has(o.sec))continue;const k=o.fecha?o.fecha.padEnd(7,'-00')+(o.aprox?'a':'b'):'';g.has(k)?g.get(k).push(o):g.set(k,[o])}
 return[...g].sort((a,b)=>a[0]<b[0]?1:-1).map(([k,lista])=>({id:'f-'+(k||'x'),lista,abierta:true,tema:'claro',nombre:()=>{if(!k)return[t('nada')];const s=mes({fecha:lista[0].fecha},'long').split(' ');return[s[0][0].toUpperCase()+s[0].slice(1),[s[1],lista[0].aprox&&t('antes')].filter(Boolean).join(' ')]}}))}
function secciones(){const zona=$('#lista');espia.forEach(o=>o.disconnect());espia=[];cajas=[];abrir={};zona.replaceChildren();
 for(const s of modo==='fecha'?meses():D.secciones){const lista=s.lista||D.obras.filter(o=>o.sec===s.id&&!o.oculta);if(!lista.length)continue;
  const n=el('section','sec '+(s.tema==='negro'?'negro':'claro')+(s.cajon?' cajon':'')+(s.lista?' mes':''));n.id=s.id;if(s.tema==='negro')n.append(el('div','rombos a'),el('div','rombos b'));
  const cab=el('button','cab');cab.setAttribute('aria-expanded',!!s.abierta);cab.setAttribute('aria-controls','c-'+s.id);
  const mando=el('span','mando'),as=el('span','asoma');lista.slice(0,innerWidth<560?2:4).forEach((o,i)=>{const im=new Image;im.loading='lazy';im.src=ruta(o.id,'s',o.ext);im.alt='';im.style.setProperty('--i',i);as.append(im)});mando.append(as,el('span','bola'));
  const h=di(el('h2'),n=>{const [a,b]=s.nombre?s.nombre():[tx(s,'titulo'),s.cajon&&String(lista.length)];n.replaceChildren(a);if(b)n.append(' ',el('small','',b))});cab.append(h,mando);
  const caja=el('div','caja'+(s.abierta?'':' cerrada'));caja.id='c-'+s.id;const d=el('div');if(s.texto)d.append(letra('p','texto',()=>tx(s,'texto')));const g=el('div','grilla');d.append(g);caja.append(d);n.append(cab,caja);zona.append(n);
  const poner=x=>{cab.setAttribute('aria-expanded',x);caja.classList.toggle('cerrada',!x)};cab.onclick=()=>poner(cab.getAttribute('aria-expanded')!=='true');abrir[s.id]=()=>poner(true);
  acomodar(g,lista,s.cajon,true);cajas.push([g,lista,s.cajon]);
  const a=$(`.nav-l a[href="#${CSS.escape(s.id)}"]`);if(a){const ob=new IntersectionObserver(e=>{const x=e[0].isIntersecting;a.classList.toggle('aqui',x);if(x)a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.offsetLeft-24,behavior:calma?'auto':'smooth'})},{rootMargin:'-45% 0px -54% 0px'});ob.observe(n);espia.push(ob)}}}
function menu(){const m=$('.nav-l');for(const s of D.secciones)if(!s.cajon&&D.obras.some(o=>o.sec===s.id&&!o.oculta)){const a=letra('a','',()=>tx(s,'titulo'));a.href='#'+s.id;a.onclick=()=>{if(modo!=='mejor')vistaA('mejor',true);abrir[s.id]?.()};m.append(a)}
 let r;new ResizeObserver(()=>{clearTimeout(r);r=setTimeout(()=>cajas.forEach(c=>acomodar(...c)),120)}).observe($('#lista'));
 const v=$('.orden');di(v,n=>n.setAttribute('aria-label',t('orden')));for(const k of['mejor','fecha']){const b=letra('button','',()=>t(k));b.dataset.m=k;b.setAttribute('aria-pressed',k===modo);b.onclick=()=>vistaA(k);v.append(b)}
 v.hidden=!D.obras.some(o=>o.fecha&&!o.oculta)}
function vistaA(k,ya){if(k===modo)return;modo=k;$('.orden').dataset.m=k;for(const b of $('.orden').children)b.setAttribute('aria-pressed',b.dataset.m===k);document.querySelectorAll('.nav-l .aqui').forEach(a=>a.classList.remove('aqui'));const z=$('#lista');
 if(ya||calma)return secciones();const s=z.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(14px)'}],{duration:180,easing:'ease-in',fill:'forwards'});s.finished.then(()=>{secciones();s.cancel()})}
// aviso de web en proceso: dos cintas; corren con el scroll y cambian de sentido con él
function cintas(){const z=$('.cintas'),S=D.sitio;if(!S.aviso){z.remove();raiz.classList.add('sincinta');return}
 di($('.cintas p'),n=>n.textContent=tx(S,'aviso'));const as=[];
 [()=>L==='es'?S.aviso_en||S.aviso:S.aviso,()=>tx(S,'aviso')].forEach((f,i)=>{const c=el('div','cinta c'+i),r=el('div','riel');c.ariaHidden='true';for(let k=0;k<2;k++){const g=el('div');for(let j=0;j<6;j++)g.append(letra('span','',f),el('i'));r.append(g)}c.append(r);z.append(c);
  if(!calma){const a=r.animate({transform:['translate3d(0,0,0)','translate3d(-50%,0,0)']},{duration:i?64000:80000,iterations:Infinity});a.currentTime=32e6;as.push([a,i?1:-1])}});
 if(calma)return;let v=0,sen=1,y=scrollY,on=0,vista=0;const pon=()=>as.forEach(([a,d])=>a.playbackRate=d*sen*(1+v)),paso=()=>{v*=.94;if(v<.03){v=0;on=0;return pon()}pon();requestAnimationFrame(paso)};
 new IntersectionObserver(e=>{vista=e.at(-1).isIntersecting;as.forEach(([a])=>vista?a.play():a.pause());pon()}).observe(z);
 addEventListener('scroll',()=>{const d=scrollY-y;y=scrollY;if(!vista||!d)return;sen=d>0?1:-1;v=Math.min(16,v+Math.abs(d)*.09);if(!on){on=1;requestAnimationFrame(paso)}},{passive:true})}
function idioma(){const b=$('.idioma'),pon=x=>{L=x;raiz.lang=x;document.title=`${D.sitio.nombre}, ${t('dibujos')}`;textos=textos.filter(([n])=>n.isConnected);for(const [n,f] of textos)f(n)};
 di(b,n=>{n.textContent=t('ab');n.setAttribute('aria-label',t('otro'));n.title=t('otro')});di($('.saltar'),n=>n.textContent=t('saltar'));di($('.nav'),n=>n.setAttribute('aria-label',t('menu')));di($('.invertir'),n=>n.setAttribute('aria-label',t('invertir')));di($('.nariz'),n=>n.setAttribute('aria-label',t('nariz')));di($('.serio'),n=>n.alt=t('enri'));for(const b of document.querySelectorAll('.compartir')){di(b,n=>{n.setAttribute('aria-label',t('compartir'));if(!n.querySelector('svg'))n.textContent=t('compartir')});b.onclick=()=>compartir()}cintas();
 b.onclick=()=>{const x=L==='es'?'en':'es';try{localStorage.idioma=x}catch{}const q=new URL(location);if(q.searchParams.has('lang')){q.searchParams.set('lang',x);history.replaceState(history.state,'',q)}
  if(calma)return pon(x);const ns=['.pie-portada','#obras','.fin','.nav-l'].map(q=>$(q));Promise.all(ns.map(n=>n.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).finished)).then(as=>{pon(x);as.forEach(a=>a.cancel());ns.forEach(n=>n.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'}))})}}

function portada(){const S=D.sitio,h=$('.nombre');$('.marca').textContent=S.nombre;document.title=`${S.nombre}, ${t('dibujos')}`;h.setAttribute('aria-label',S.nombre);
 [...S.nombre].forEach((c,i)=>{const s=el('span','',c===' '?'\u00a0':c);s.style.setProperty('--i',i);s.ariaHidden='true';h.append(s)});
 for(const k of['intro','pista','sobre'])di($('.'+k),n=>n.textContent=tx(S,k));
 for(const l of S.enlaces||[])if(/^(https?:|mailto:)/i.test(l.url)){const li=el('li'),a=el('a','boton',l.texto);a.href=l.url;a.rel='me noopener';a.target='_blank';li.append(a);$('.enlaces').append(li)}
 const medir=()=>{const W=h.parentElement.clientWidth-2*parseFloat(getComputedStyle(h.parentElement).paddingLeft);const ap=innerHeight<=500&&innerWidth>innerHeight?.55:1;h.style.fontSize='100px';h.style.fontSize=Math.min(100*W*ap/(h.offsetWidth-9),innerHeight*.42)+'px'};
 let aw=0;new ResizeObserver(()=>{if(innerWidth!==aw){aw=innerWidth;medir()}}).observe(raiz);
 const cara=$('.cara'),cab=$('.cabeza'),nz=$('.nariz');
 document.fonts.load('800 100px Anybody').then(()=>{medir();requestAnimationFrame(()=>raiz.classList.add('listo'));setTimeout(()=>cara.classList.add('visto'),1100)});
 let tr;nz.onclick=()=>{navigator.vibrate?.(12);ola();clearTimeout(tr);cara.classList.add('visto','rie');tr=setTimeout(()=>cara.classList.remove('rie'),2400);if(calma)return;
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

const elige=()=>{const q=new URLSearchParams(location.search).get('lang');if(T[q])return q;try{if(T[localStorage.idioma])return localStorage.idioma}catch{}return(navigator.languages||[navigator.language]).some(x=>/^es/i.test(x))?'es':'en'};
L=elige();raiz.lang=L;D=await datos();idioma();invertir();portada();menu();secciones();
const suya=o=>ver(D.obras.filter(x=>x.sec===o.sec&&!x.oculta),o);
new IntersectionObserver((e,ob)=>{if(!e.some(x=>x.isIntersecting))return;ob.disconnect();import('./monton.js').then(m=>m.monton($('.cierre'),D.obras,(b,o)=>di(b,n=>n.setAttribute('aria-label',t('verX',tx(o,'titulo')))),suya,ruta))},{rootMargin:'1600px'}).observe($('.cierre'));
// un dibujo compartido abre directo
{const id=new URLSearchParams(location.search).get('d'),o=id&&D.obras.find(x=>x.id===id&&!x.oculta);if(o){history.replaceState(null,'',location.pathname);suya(o)}}
// proteger los dibujos: sin menú de guardar, sin arrastrar, sin seleccionar
for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>{if(e.target.closest?.('.marco,.telon,.visor,.pega,.cara,.asoma')||/^(IMG|VIDEO|CANVAS)$/.test(e.target.nodeName))e.preventDefault()});
if(!calma)(window.requestIdleCallback||setTimeout)(async()=>{const T=await import('./tinta.js'),cs=D.obras.filter(o=>o.v&&!o.oculta).map(o=>o.v);
 T.gota($('.portada'),$('.nariz'),cs).then(f=>ola=f);if(matchMedia('(hover:hover)').matches)T.agua();
 // se compila ya, mientras miras la portada: así no traba al bajar
 T.pintura($('.cierre'),cs)});
if(location.hash.length>1)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));
