import {filas} from './grilla.js';import {abrirVisor} from './visor.js';
const $=(q,e=document)=>e.querySelector(q),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
// el editor abre esta misma página en un marco y le pasa sus datos vivos
const ED=(()=>{try{return new URLSearchParams(location.search).has('editar')&&parent!==self&&parent.EDITOR||null}catch{return null}})();
let D,locales={},L='es',textos=[];
// textos de la interfaz; lo que escribe el artista vive en data.json (campo y campo_en)
const T={es:{dibujos:'dibujos',saltar:'Ir a los dibujos',menu:'Secciones',ver:'Ver en grande',verX:x=>`Ver ${x||'dibujo'} en grande`,lapiz:'a lápiz',color:'a color',telon:'Pasar del lápiz al color',mejor:'Lo mejor',fecha:'Por fecha',orden:'Orden',antes:'o antes',nada:'Sin fecha',otro:'Read in English',ab:'EN',borrador:'Vista previa. Volver a editar',anterior:'Anterior',siguiente:'Siguiente',alejar:'Alejar',acercar:'Acercar',cerrar:'Cerrar',dibujo:'Dibujo',sint:'Sin título',proceso:'Sin terminar',compartir:'Compartir',copiado:'Enlace copiado',portada:x=>`Portada: ${x}`,verificar:'Verificar en Credly',claro:'Galería 3D',claroT:'Camina entre mis dibujos'},
 en:{dibujos:'drawings',saltar:'Skip to the drawings',menu:'Sections',ver:'View larger',verX:x=>`View ${x||'drawing'} larger`,lapiz:'in pencil',color:'in color',telon:'Slide from pencil to color',mejor:'The best',fecha:'By date',orden:'Order',antes:'or earlier',nada:'No date',otro:'Leer en español',ab:'ES',borrador:'Preview. Back to editing',anterior:'Previous',siguiente:'Next',alejar:'Zoom out',acercar:'Zoom in',cerrar:'Close',dibujo:'Drawing',sint:'Untitled',proceso:'Unfinished',compartir:'Share',copiado:'Link copied',portada:x=>`Cover: ${x}`,verificar:'Verify on Credly',claro:'3D gallery',claroT:'Walk among my drawings'}};
const t=(k,...a)=>typeof T[L][k]==='function'?T[L][k](...a):T[L][k],tx=(o,k)=>L==='en'&&o[k+'_en']||o[k]||'';
const di=(n,f)=>{textos.push([n,f]);f(n);return n},letra=(e,c,f)=>di(el(e,c),n=>n.textContent=f());
const mes=(o,m='short')=>{if(!/^\d{4}(-\d\d)?$/.test(o.fecha||''))return'';const [a,b]=o.fecha.split('-'),x=b?new Intl.DateTimeFormat(L,{month:m,year:'numeric'}).format(new Date(a,b-1,2)).replace(' de ',' ').replace('.',''):a;return o.aprox?`${x} ${t('antes')}`:x};
const conPie=o=>({titulo:tx(o,'titulo'),desc:tx(o,'desc'),fecha:[mes(o),o.proceso&&t('proceso')].filter(Boolean).join(', ')});
// lo oculto no sale en ningún lado: ni el dibujo ni los de una categoría oculta
let tapadas=new Set;const visible=o=>!o.oculta&&!tapadas.has(o.sec),mundo=()=>D.secciones.find(s=>s.mundo)||{id:'claro',mundo:true};
const TAM={s:560,m:1200,l:2400};
export const ruta=(id,t,ext)=>{const r=`art/${id}-${t}.${ext}`;return locales[r]||r};
const anchos=o=>Object.entries(TAM).map(([t,m])=>`${ruta(o.id,t,o.ext)} ${Math.round(o.w*Math.min(1,m/Math.max(o.w,o.h)))}w`).join(',');
const imagen=(o,px,alt)=>{const i=new Image;i.alt=alt;i.loading='lazy';i.decoding='async';i.sizes=px+'px';i.srcset=anchos(o);i.src=ruta(o.id,'m',o.ext);const y=()=>i.classList.add('ya');i.complete&&i.naturalWidth?y():i.addEventListener('load',y,{once:true});return i};

async function datos(){
 if(ED){locales=ED.urls;raiz.classList.add('ed');return ED.data}
 if(new URLSearchParams(location.search).has('borrador')){const b=await (await import('./borrador.js')).leer().catch(()=>0);
  if(b){for(const [r,f] of Object.entries(b.archivos))locales[r]=URL.createObjectURL(f);const a=el('a','borrador');a.href='editar/';di(a,n=>n.textContent=t('borrador'));document.body.append(a);return b.data}}
 return (await fetch('data.json',/[?&]borrador/.test(location.search)?{cache:'reload'}:{})).json()}

const vista=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const n=e.target;n.classList.remove('espera');vista.unobserve(n)}},{rootMargin:'0px -4% -6% 0px'});

// los videos solo cargan y corren cuando se ven
const cine=new IntersectionObserver(es=>{for(const {target:v,isIntersecting:x} of es){if(x){v.src||=ruta(v.dataset.o,'v',v.dataset.e);v.play().catch(()=>{})}else v.pause()}},{threshold:.2});
const video=o=>{const v=el('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none',disablePictureInPicture:true});v.ariaHidden='true';v.tabIndex=-1;v.dataset.o=o.id;v.dataset.e=o.video;v.addEventListener('playing',()=>v.classList.add('ya'),{once:true});cine.observe(v);return v};
const ver=(lista,o)=>abrirVisor(lista,lista.indexOf(o),id=>$(`#obras .telon[data-id="${CSS.escape(id)}"],#obras .marco[data-id="${CSS.escape(id)}"]`),ruta,{t,pie:conPie,compartir});
// en el teléfono abre el menú de compartir; en compu copia el enlace
let tv;async function compartir(o){const url=location.origin+location.pathname+(o?.id?'?d='+encodeURIComponent(o.id):''),title=[tx(o||{},'titulo'),D.sitio.nombre].filter(Boolean).join(', ');
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,url})}catch{}return}
 try{await navigator.clipboard.writeText(url)}catch{return prompt(t('compartir'),url)}const v=$('.voz');document.body.append(v);v.textContent=t('copiado');v.classList.add('si');clearTimeout(tv);tv=setTimeout(()=>v.classList.remove('si'),2200)}
// en el editor la misma foto se reusa al rehacer la página: así no parpadea
const fotos=new Map;
function pieza(o,px,i,lista,mini){const f=el('figure','pieza'+(!o.v&&!o.video&&/^#([ef][0-9a-f]){3}$/i.test(o.c||'')?' lapiz':''));f.style.setProperty('--r',o.w/o.h);f.style.setProperty('--d',i*.09+'s');
 const m=el('button','marco');m.style.background=o.c||'#ddd';di(m,n=>n.setAttribute('aria-label',t('verX',tx(o,'titulo'))));let im=ED&&fotos.get(o.id+o.ext);if(!im)fotos.set(o.id+o.ext,im=imagen(o,px,''));im.sizes=px+'px';m.append(im);if(o.video&&!calma)m.append(video(o));m.dataset.id=o.id;m.onclick=()=>ver(lista,o);if(mini){f.append(m);return f}
 const p=el('figcaption','pie');const l=el('div','linea');l.append(letra('h3',o.titulo?'':'sint',()=>tx(o,'titulo')||t('sint')));if(o.proceso)l.append(letra('span','proceso',()=>t('proceso')));if(o.fecha)l.append(letra('time','',()=>mes(o)));p.append(l);if(o.desc){p.append(letra('p','',()=>tx(o,'desc')))}f.append(m,p);return f}

const t_=t;
function telon(o,lista){const w=el('div','antes'),t=el('div','telon');t.style.setProperty('--r',o.w/o.h);t.dataset.id=o.id;
 const px=Math.min(innerWidth,700),a=di(imagen({...o,id:o.antes,ext:o.antesExt||o.ext},px,''),n=>n.alt=`${tx(o,'titulo')}, ${t_('lapiz')}`),b=di(imagen(o,px,''),n=>n.alt=`${tx(o,'titulo')}, ${t_('color')}`);b.classList.add('arriba');
 const r=el('input');Object.assign(r,{type:'range',min:0,max:100,value:50});di(r,n=>n.setAttribute('aria-label',t_('telon')));t.append(a,b,el('i'),r);
 let p=50,m=50,v=0,on=0;const paso=()=>{v=calma?m-p:v*.72+(m-p)*.12;p+=v;t.style.setProperty('--p',p+'%');if(Math.abs(v)>.02||Math.abs(m-p)>.02)requestAnimationFrame(paso);else on=0};
 const ir=x=>{m=Math.max(0,Math.min(100,x));r.value=m;if(!on){on=1;requestAnimationFrame(paso)}};r.oninput=()=>ir(+r.value);
 const de=e=>{const c=t.getBoundingClientRect();ir((e.clientX-c.left)/c.width*100)};
 // con el dedo espera a ver si vas de lado: pasar por encima al bajar no lo mueve
 let ix=null;t.onpointerdown=e=>{if(e.button)return;t.setPointerCapture(e.pointerId);ix=e.clientX;if(e.pointerType==='mouse'){t.classList.add('toma');de(e)}};t.onpointermove=e=>{if(ix===null)return;if(Math.abs(e.clientX-ix)>5)t.classList.add('toma');if(t.classList.contains('toma'))de(e)};t.onpointerup=e=>{if(ix!==null)de(e);ix=null;t.classList.remove('toma')};t.onpointercancel=()=>{ix=null;t.classList.remove('toma')};
 const c=el('div');c.append(letra('h3','',()=>tx(o,'titulo')||t_('sint')));if(o.fecha)c.append(letra('time','',()=>mes(o)));if(o.desc)c.append(letra('p','',()=>tx(o,'desc')));const z=letra('button','boton',()=>t_('ver'));z.onclick=()=>ver(lista,o);c.append(z);w.append(t,c);return w}

// al reacomodar, los mismos dibujos viajan a su lugar nuevo en vez de parpadear
const cerca=r=>r.right>-200&&r.left<innerWidth+200&&r.bottom>-200&&r.top<innerHeight+200;
const fotoDe=z=>{const m=new Map;if(!calma)for(const n of z.querySelectorAll('.marco[data-id],.telon')){const r=n.getBoundingClientRect();if(r.width)m.set(n.dataset.id,r)}return m};
function viaja(z,antes){if(calma||!antes.size)return;const va=[];for(const n of z.querySelectorAll('.marco[data-id],.telon')){const a=antes.get(n.dataset.id),b=n.getBoundingClientRect();if(!b.width||!cerca(b)&&!(a&&cerca(a)))continue;va.push([n,a,b])}
 for(const [n,a,b] of va){const p=n.closest('.pieza');p?.classList.remove('espera');if(!a||!cerca(a)){n.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'});continue}
  if(Math.abs(a.left-b.left)+Math.abs(a.top-b.top)+Math.abs(a.width-b.width)<2)continue;
  n.animate([{transformOrigin:'0 0',transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'});n.nextElementSibling?.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})}}
const guardadas=caja=>{const m=new Map;for(const n of caja.querySelectorAll('.pieza,.antes'))m.set(n.querySelector('[data-id]').dataset.id,n);return m};
const pone=(m,o,px,i,lista,mini,primera)=>{const v=m.get(o.id);if(v){for(const im of v.querySelectorAll('img'))im.sizes=px+'px';return v}const p=pieza(o,px,i,lista,mini);if(primera&&!calma&&!m.size){p.classList.add('espera');vista.observe(p)}return p};

function acomodar(caja,lista,mini,primera){const W=caja.clientWidth;if(!W||caja._w===W)return;caja._w=W;const ya=guardadas(caja);
 const hueco=mini?10:Math.max(10,Math.min(24,innerWidth*.015)),meta=mini?W<560?W*.3:Math.max(150,W*.14):W<560?W*.4:Math.min(W*.27,innerHeight*.5);
 const frag=document.createDocumentFragment();let grupo=[];
 const soltar=()=>{if(!grupo.length)return;const rs=grupo.map(o=>o.w/o.h);for(const [a,b] of filas(rs,W,meta,hueco,mini?70:W<560?112:150,mini?9:5)){const f=el('div','fila'),s=rs.slice(a,b).reduce((x,y)=>x+y),h=(W-hueco*(b-a-1))/s;
   // una pieza sola y alta no debe comerse la pantalla
   if(b-a===1&&h>innerHeight*.78&&W>=560){f.style.maxWidth=innerHeight*.78*rs[a]+'px'}
   grupo.slice(a,b).forEach((o,i)=>f.append(pone(ya,o,Math.ceil(h*o.w/o.h),i,lista,mini,primera)));frag.append(f)}grupo=[]};
 for(const o of lista)if(!mini&&(o.antes||o.grande&&(W<560||W*o.h/o.w<innerHeight*.8))){soltar();if(o.antes)frag.append(ya.get(o.id)||telon(o,lista));else{grupo=[o];soltar()}}else grupo.push(o);soltar();caja.replaceChildren(frag)}

// certificados oficiales de una categoría
function certs(s){const w=el('div','certs');for(const c of s.certs){const n=el('div','cert');if(c.sigla)n.append(el('b','',c.sigla));const d=el('div');d.append(letra('h3','',()=>tx(c,'titulo')),letra('p','',()=>tx(c,'texto')));
 if(/^https:/i.test(c.url)){const a=letra('a','',()=>t('verificar'));a.href=c.url;a.target='_blank';a.rel='noopener';d.append(a)}n.append(d);w.append(n)}return w}

const TEMAS=new Set(['claro','negro','cielo']);
let cajas=[],espia=[],modo='mejor',abrir={};
// por fecha: un grupo por mes, lo nuevo arriba; lo aproximado y lo que no tiene fecha al final
function meses(){const g=new Map,sin=new Set(D.secciones.filter(s=>s.cajon).map(s=>s.id));for(const o of D.obras){if(!visible(o)||sin.has(o.sec))continue;const k=o.fecha?o.fecha.padEnd(7,'-00')+(o.aprox?'a':'b'):'';g.has(k)?g.get(k).push(o):g.set(k,[o])}
 return[...g].sort((a,b)=>a[0]<b[0]?1:-1).map(([k,lista])=>({id:'f-'+(k||'x'),lista,abierta:true,tema:'claro',nombre:()=>{if(!k)return[t('nada')];const s=mes({fecha:lista[0].fecha},'long').split(' ');return[s[0][0].toUpperCase()+s[0].slice(1),[s[1],lista[0].aprox&&t('antes')].filter(Boolean).join(' ')]}}))}
const $$claro=$('.claro-b');
function secciones(){const zona=$('#lista');espia.forEach(o=>o.disconnect());espia=[];cajas=[];abrir={};zona.replaceChildren();
 const el_claro=$$claro,m_=mundo(),ss=modo==='fecha'?[...meses(),m_]:D.secciones.includes(m_)?D.secciones:[...D.secciones,m_];
 for(const s of ss){if(s.oculta)continue;if(s.mundo){zona.append(el_claro);continue}const lista=s.lista||D.obras.filter(o=>o.sec===s.id&&!o.oculta);if(!lista.length)continue;
  const n=el('section','sec '+(TEMAS.has(s.tema)?s.tema:'claro')+(s.cajon?' cajon':'')+(s.lista?' mes':''));n.id=s.id;
  const cab=el('button','cab');cab.setAttribute('aria-expanded',!!s.abierta);cab.setAttribute('aria-controls','c-'+s.id);
  const mando=el('span','mando'),as=el('span','asoma');lista.slice(0,innerWidth<560?2:4).forEach((o,i)=>{const im=new Image;im.loading='lazy';im.src=ruta(o.id,'s',o.ext);im.alt='';im.style.setProperty('--i',i);as.append(im)});mando.append(as,el('span','bola'));
  const h=di(el('h2'),n=>{const [a,b]=s.nombre?s.nombre():[tx(s,'titulo'),String(lista.length)];n.replaceChildren(a);if(b)n.append(' ',el('small','',b))});cab.append(h,mando);
  const caja=el('div','caja'+(s.abierta?'':' cerrada'));caja.id='c-'+s.id;const d=el('div');if(s.texto)d.append(letra('p','texto',()=>tx(s,'texto')));const g=el('div','grilla');if(s.certs?.length)d.append(certs(s));d.append(g);caja.append(d);n.append(cab,caja);zona.append(n);
  const poner=x=>{cab.setAttribute('aria-expanded',x);caja.classList.toggle('cerrada',!x);if(x)acomodar(g,lista,s.cajon,true)};cab.onclick=()=>poner(cab.getAttribute('aria-expanded')!=='true');abrir[s.id]=()=>poner(true);
  acomodar(g,lista,s.cajon,true);cajas.push([g,lista,s.cajon]);
  const a=$(`.nav-l a[href="#${CSS.escape(s.id)}"]`);if(a){const ob=new IntersectionObserver(e=>{const x=e[0].isIntersecting;a.classList.toggle('aqui',x);if(x)a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.offsetLeft-24,behavior:calma?'auto':'smooth'})},{rootMargin:'-45% 0px -54% 0px'});ob.observe(n);espia.push(ob)}}}
function enlacesMenu(){const m=$('.nav-l');m.replaceChildren();const m_=mundo();for(const s of D.secciones.includes(m_)?D.secciones:[...D.secciones,m_])if(!s.oculta&&!s.cajon&&(s.mundo||D.obras.some(o=>o.sec===s.id&&!o.oculta))){const a=letra('a','',()=>tx(s,'titulo')||(s.mundo?t('claro'):''));a.href='#'+(s.mundo?'claro':s.id);if(!s.mundo)a.onclick=()=>{if(modo!=='mejor')vistaA('mejor',true);abrir[s.id]?.()};m.append(a)}}
function menu(){enlacesMenu();
 let r;new ResizeObserver(()=>{clearTimeout(r);r=setTimeout(()=>{const z=$('#lista'),a=fotoDe(z);cajas.forEach(c=>acomodar(...c));viaja(z,a)},70)}).observe($('#lista'));
 const v=$('.orden');di(v,n=>n.setAttribute('aria-label',t('orden')));for(const k of['mejor','fecha']){const b=letra('button','',()=>t(k));b.dataset.m=k;b.setAttribute('aria-pressed',k===modo);b.onclick=()=>vistaA(k);v.append(b)}
 v.hidden=!D.obras.some(o=>o.fecha&&visible(o))}
// el claro: el lugar en pixel art; el video solo carga al verse
function claro(){const n=$$claro,v=$('video',n);if(new URLSearchParams(location.search).has('borrador'))n.href='mundo/?borrador=1';di($('b',n),n=>n.textContent=tx(mundo(),'titulo')||t('claro'));di($('i',n),n=>n.textContent=tx(mundo(),'texto')||t('claroT'));if(!calma)new IntersectionObserver(([e])=>{if(e.isIntersecting){v.src||='assets/claro.mp4';v.play().catch(()=>{})}else v.pause()},{threshold:.15}).observe(n)}
// textos que el artista movió de sitio: [x, y, tamaño] en % del ancho, aparte para celular y compu
const LUGAR={nombre:'.listo .nombre',aviso:'.letrero',intro:'.intro',sobre:'.sobre',claro:'.claro-b span'};
function lugares(){let c='';for(const [m,q] of[['cel','(max-width:720px)'],['pc','(min-width:721px)']]){let r='';for(const [k,sel] of Object.entries(LUGAR)){const p=D.sitio.lugar?.[k]?.[m];if(Array.isArray(p)&&p.every(Number.isFinite))r+=`${sel}{translate:${p[0]}vw ${p[1]}vw;scale:${p[2]||1};${k==='intro'?'position:relative;z-index:4;':''}}`}if(r)c+=`@media${q}{${r}}`}
 let n=$('#lugares');if(!n){n=el('style');n.id='lugares';document.head.append(n)}n.textContent=c;acomoda()}
// un texto movido no se sale de la pantalla aunque en el otro idioma sea más largo
function acomoda(){if(ED)return;const m=innerWidth<=720?'cel':'pc';for(const [k,sel] of Object.entries(LUGAR)){const n=$(sel),p=D.sitio.lugar?.[k]?.[m];if(!n)continue;n.style.translate='';if(!p)continue;const r=n.getBoundingClientRect(),d=r.right>innerWidth-6?Math.max(innerWidth-6-r.right,6-r.left):r.left<6?6-r.left:0;if(d)n.style.translate=`calc(${p[0]}vw + ${d}px) ${p[1]}vw`}}
addEventListener('resize',()=>D&&acomoda());document.fonts?.ready.then(()=>D&&acomoda());
function vistaA(k,ya){if(k===modo)return;modo=k;$('.orden').dataset.m=k;for(const b of $('.orden').children)b.setAttribute('aria-pressed',b.dataset.m===k);document.querySelectorAll('.nav-l .aqui').forEach(a=>a.classList.remove('aqui'));const z=$('#lista');
 if(ya||calma)return secciones();const a=fotoDe(z);secciones();viaja(z,a)}
// letrero de web en proceso, pintado sobre la portada
function letrero(){di($('.letrero'),n=>{n.textContent=tx(D.sitio,'aviso');n.hidden=!n.textContent})}
let habla;function idioma(){const b=$('.idioma'),pon=x=>{L=x;raiz.lang=x;document.title=`${D.sitio.nombre}, ${t('dibujos')}`;textos=textos.filter(([n])=>n.isConnected);for(const [n,f] of textos)f(n);acomoda()};habla=pon;
 di(b,n=>{n.textContent=t('ab');n.setAttribute('aria-label',t('otro'));n.title=t('otro')});di($('.saltar'),n=>n.textContent=t('saltar'));di($('.nav'),n=>n.setAttribute('aria-label',t('menu')));for(const b of document.querySelectorAll('.compartir')){di(b,n=>{n.setAttribute('aria-label',t('compartir'));if(!n.querySelector('svg'))n.textContent=t('compartir')});b.onclick=()=>compartir()}letrero();
 b.onclick=()=>{const x=L==='es'?'en':'es';try{localStorage.idioma=x}catch{}const q=new URL(location);if(q.searchParams.has('lang')){q.searchParams.set('lang',x);history.replaceState(history.state,'',q)}
  if(calma)return pon(x);const ns=['.letrero','.entrada','#obras','.fin','.nav-l'].map(q=>$(q)).filter(Boolean);Promise.all(ns.map(n=>n.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).finished)).then(as=>{pon(x);as.forEach(a=>a.cancel());ns.forEach(n=>n.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'}))})}}

function redes(){$('.enlaces').replaceChildren();for(const l of D.sitio.enlaces||[])if(/^(https?:|mailto:)/i.test(l.url)){const li=el('li'),a=el('a','',l.texto);a.href=l.url;a.rel='me noopener';a.target='_blank';li.append(a);$('.enlaces').append(li)}}
function portada(){di($('.nombre'),h=>{const x=D.sitio.nombre;h.textContent=$('.marca').textContent=x;raiz.style.setProperty('--n',Math.max(6,x.length))});
 for(const k of['intro','sobre'])di($('.'+k),n=>n.textContent=tx(D.sitio,k));turnos();redes();
 Promise.race([Promise.all([document.fonts.load('100px Young'),$('.capa').decode().catch(()=>{})]),new Promise(r=>setTimeout(r,2500))]).then(()=>raiz.classList.add('listo'));
 new IntersectionObserver(e=>{const b=!e[0].isIntersecting;raiz.classList.toggle('bajo',b);if(!b)$('.nav-l').scrollTo({left:0})},{rootMargin:'-220px 0px 0px'}).observe($('.portada'))}

// la portada cambia sola; tocar una raya elige esa pintura y la deja quieta
function turnos(){const P=$('.portada'),capas=$('.capas'),fija=$('.capa',capas),obras=D.obras.filter(o=>o.portada&&visible(o));if(!obras.length)return;
 const caras=obras.map(o=>o.id===fija.dataset.id&&!locales[ruta(o.id,'m',o.ext)]?fija:null),z=$('.turnos');let i=0,sola=!calma,vis=true,tm,pide=0;
 const cara=k=>{if(caras[k])return caras[k];const o=obras[k],n=imagen(o,Math.round(Math.max(capas.clientWidth,capas.clientHeight*o.w/o.h)),'');n.loading='eager';n.className='capa fuera';n.style.objectPosition=o.foco||'50% 40%';capas.append(n);return caras[k]=n};
 const marca=()=>[...z.children].forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.classList.toggle('corre',k===i&&sola&&vis)});
 const espera=()=>{clearTimeout(tm);if(sola&&vis&&obras.length>1&&!document.hidden){tm=setTimeout(()=>ir((i+1)%obras.length),7000);setTimeout(()=>sola&&vis&&raiz.classList.contains('listo')&&cara((i+1)%obras.length),2500)}marca()};
 const ir=async k=>{const n=cara(k),q=++pide;try{await n.decode()}catch{}if(q!==pide)return;i=k;fija.classList.toggle('fuera',n!==fija);for(const c of caras)c?.classList.toggle('fuera',c!==n);espera()};
 if(obras.length>1)obras.forEach((o,k)=>{const b=el('button');di(b,n=>n.setAttribute('aria-label',t('portada',tx(o,'titulo')||t('sint'))));b.onclick=()=>{sola=false;ir(k)};z.append(b)});
 if(caras[0]){fija.style.objectPosition=obras[0].foco||'';espera()}else ir(0);
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;espera()},{threshold:.15}).observe(P);document.addEventListener('visibilitychange',espera)}

let sy=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-sy)>6){raiz.classList.toggle('baja',y>sy);sy=y}},{passive:true});
const elige=()=>{const q=new URLSearchParams(location.search).get('lang');if(T[q])return q;try{if(T[localStorage.idioma])return localStorage.idioma}catch{}return(navigator.languages||[navigator.language]).some(x=>/^es/i.test(x))?'es':'en'};
const mira=()=>tapadas=new Set(D.secciones.filter(s=>s.oculta).map(s=>s.id));
L=elige();raiz.lang=L;D=await datos();mira();idioma();lugares();portada();menu();claro();secciones();
// el editor avisa: solo cambió una letra, un lugar, o hay que rehacer la página
if(ED)ED.listo({letras(){textos=textos.filter(([n])=>n.isConnected);for(const [n,f] of textos)f(n)},lugares,abrir:id=>abrir[id]?.(),idioma:()=>L,habla:x=>habla(x),rehace(d,anima){D=d;mira();const z=$('#lista'),y=scrollY,cerradas=new Set([...z.querySelectorAll('.cab')].filter(c=>c.getAttribute('aria-expanded')!=='true').map(c=>c.parentNode.id)),habia=new Set([...z.children].map(n=>n.id)),a=anima?fotoDe(z):new Map;enlacesMenu();redes();secciones();for(const n of z.querySelectorAll('.sec'))if(habia.has(n.id)&&!cerradas.has(n.id))abrir[n.id]();lugares();this.letras();scrollTo({top:y,behavior:'instant'});if(anima)viaja(z,a)}});
const suya=o=>ver(D.obras.filter(x=>x.sec===o.sec&&!x.oculta),o);
// un dibujo compartido abre directo
{const id=new URLSearchParams(location.search).get('d'),o=id&&D.obras.find(x=>x.id===id&&visible(x));if(o){history.replaceState(null,'',location.pathname);suya(o)}}
// proteger los dibujos: sin menú de guardar, sin arrastrar, sin seleccionar
for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>{if(ED||e.target.closest?.('.marco,.telon,.visor,.portada,.cierre,.asoma,.claro-b')||/^(IMG|VIDEO)$/.test(e.target.nodeName))e.preventDefault()});
if(location.hash.length>1)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));
