import {filas,bloques} from './grilla.js';import {abrirVisor} from './visor.js';
const $=(q,e=document)=>e.querySelector(q),el=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
const calma=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
// de lado en PC y pantallas acostadas grandes; el CSS usa la misma consulta
const lado=matchMedia('(min-width:1000px) and (min-height:540px) and (orientation:landscape)');
let D,locales={},L='es',textos=[];
// textos de la interfaz; lo que escribe el artista vive en data.json (campo y campo_en)
const T={es:{dibujos:'dibujos',saltar:'Ir a los dibujos',menu:'Secciones',ver:'Ver en grande',verX:x=>`Ver ${x||'dibujo'} en grande`,lapiz:'a lápiz',color:'a color',telon:'Pasar del lápiz al color',mejor:'Lo mejor',fecha:'Por fecha',orden:'Orden',antes:'o antes',nada:'Sin fecha',otro:'Read in English',ab:'EN',borrador:'Vista previa. Volver a editar',anterior:'Anterior',siguiente:'Siguiente',alejar:'Alejar',acercar:'Acercar',cerrar:'Cerrar',dibujo:'Dibujo',sint:'Sin título',proceso:'Sin terminar',compartir:'Compartir',copiado:'Enlace copiado',sigue:'Ver los dibujos',portada:x=>`Portada: ${x}`,verificar:'Verificar en Credly',trabajo:'Trabajo con'},
 en:{dibujos:'drawings',saltar:'Skip to the drawings',menu:'Sections',ver:'View larger',verX:x=>`View ${x||'drawing'} larger`,lapiz:'in pencil',color:'in color',telon:'Slide from pencil to color',mejor:'The best',fecha:'By date',orden:'Order',antes:'or earlier',nada:'No date',otro:'Leer en español',ab:'ES',borrador:'Preview. Back to editing',anterior:'Previous',siguiente:'Next',alejar:'Zoom out',acercar:'Zoom in',cerrar:'Close',dibujo:'Drawing',sint:'Untitled',proceso:'Unfinished',compartir:'Share',copiado:'Link copied',sigue:'See the drawings',portada:x=>`Cover: ${x}`,verificar:'Verify on Credly',trabajo:'I work with'}};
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

const vista=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){const n=e.target;n.classList.remove('espera');vista.unobserve(n)}},{rootMargin:'0px -4% -6% 0px'});

// los videos solo cargan y corren cuando se ven
const cine=new IntersectionObserver(es=>{for(const {target:v,isIntersecting:x} of es){if(x){v.src||=ruta(v.dataset.o,'v',v.dataset.e);v.play().catch(()=>{})}else v.pause()}},{threshold:.2});
const video=o=>{const v=el('video');Object.assign(v,{muted:true,loop:true,playsInline:true,preload:'none',disablePictureInPicture:true});v.ariaHidden='true';v.tabIndex=-1;v.dataset.o=o.id;v.dataset.e=o.video;v.addEventListener('playing',()=>v.classList.add('ya'),{once:true});cine.observe(v);return v};
const ver=(lista,o)=>abrirVisor(lista,lista.indexOf(o),id=>$(`#obras .telon[data-id="${CSS.escape(id)}"],#obras .marco[data-id="${CSS.escape(id)}"]`),ruta,{t,pie:conPie,compartir});
// en el teléfono abre el menú de compartir; en compu copia el enlace
let tv;async function compartir(o){const url=location.origin+location.pathname+(o?.id?'?d='+encodeURIComponent(o.id):''),title=[tx(o||{},'titulo'),D.sitio.nombre].filter(Boolean).join(', ');
 if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title,url})}catch{}return}
 try{await navigator.clipboard.writeText(url)}catch{return prompt(t('compartir'),url)}const v=$('.voz');document.body.append(v);v.textContent=t('copiado');v.classList.add('si');clearTimeout(tv);tv=setTimeout(()=>v.classList.remove('si'),2200)}
function pieza(o,px,i,lista,mini){const f=el('figure','pieza'+(!o.v&&!o.video&&/^#([ef][0-9a-f]){3}$/i.test(o.c||'')?' lapiz':''));f.style.setProperty('--r',o.w/o.h);f.style.setProperty('--d',i*.09+'s');
 const m=el('button','marco');m.style.background=o.c||'#ddd';di(m,n=>n.setAttribute('aria-label',t('verX',tx(o,'titulo'))));m.append(imagen(o,px,''));if(o.video&&!calma)m.append(video(o));m.dataset.id=o.id;m.onclick=()=>ver(lista,o);if(mini){f.append(m);return f}
 const p=el('figcaption','pie');const l=el('div','linea');l.append(letra('h3',o.titulo?'':'sint',()=>tx(o,'titulo')||t('sint')));if(o.proceso)l.append(letra('span','proceso',()=>t('proceso')));if(o.fecha)l.append(letra('time','',()=>mes(o)));p.append(l);if(o.desc){const d=letra('p','',()=>tx(o,'desc'));lado.matches?l.append(d):p.append(d)}f.append(m,p);return f}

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
const guardadas=caja=>{const m=new Map,k=lado.matches;if(caja._k===k)for(const n of caja.querySelectorAll('.pieza,.antes'))m.set(n.querySelector('[data-id]').dataset.id,n);caja._k=k;return m};
const pone=(m,o,px,i,lista,mini,primera)=>{const v=m.get(o.id);if(v){for(const im of v.querySelectorAll('img'))im.sizes=px+'px';return v}const p=pieza(o,px,i,lista,mini);if(primera&&!calma&&!m.size){p.classList.add('espera');vista.observe(p)}return p};

// el alto lo pone la pantalla; el ancho sale de la forma de los dibujos
function acomodarLado(caja,lista,mini,primera){const A=caja.clientHeight,k='l'+A;if(!A||caja._w===k)return;caja._w=k;const ya=guardadas(caja),pie=mini?0:32,g=mini?10:18,rs=lista.map(o=>o.w/o.h),frag=document.createDocumentFragment();
 for(const b of bloques(rs,A,pie,g,{ancho:innerWidth,solas:lista.map(o=>!mini&&!!(o.antes||o.grande)),min:mini?90:165})){const n=el('div','bloque');n.style.width=b.w+'px';
  for(const fi of b.filas){const o=lista[fi[0]];if(!mini&&o.antes){n.append(ya.get(o.id)||telon(o,lista));continue}const f=el('div','fila'),h=(b.w-g*(fi.length-1))/fi.reduce((p,q)=>p+rs[q],0);
   fi.forEach((q,i)=>{const o=lista[q],p=pone(ya,o,Math.ceil(h*o.w/o.h),Math.min(i,3),lista,mini,primera);f.append(p)});n.append(f)}frag.append(n)}caja.replaceChildren(frag)}
function acomodar(caja,lista,mini,primera){if(lado.matches)return acomodarLado(caja,lista,mini,primera);const W=caja.clientWidth;if(!W||caja._w===W)return;caja._w=W;const ya=guardadas(caja);
 const hueco=mini?10:Math.max(10,Math.min(24,innerWidth*.015)),meta=mini?W<560?W*.3:Math.max(150,W*.14):W<560?W*.4:Math.min(W*.3,innerHeight*.5);
 const frag=document.createDocumentFragment();let grupo=[];
 const soltar=()=>{if(!grupo.length)return;const rs=grupo.map(o=>o.w/o.h);for(const [a,b] of filas(rs,W,meta,hueco,mini?70:W<560?112:150,mini?9:5)){const f=el('div','fila'),s=rs.slice(a,b).reduce((x,y)=>x+y),h=(W-hueco*(b-a-1))/s;
   // una pieza sola y alta no debe comerse la pantalla
   if(b-a===1&&h>innerHeight*.78&&W>=560){f.style.maxWidth=innerHeight*.78*rs[a]+'px'}
   grupo.slice(a,b).forEach((o,i)=>f.append(pone(ya,o,Math.ceil(h*o.w/o.h),i,lista,mini,primera)));frag.append(f)}grupo=[]};
 for(const o of lista)if(!mini&&(o.antes||o.grande)){soltar();if(o.antes)frag.append(ya.get(o.id)||telon(o,lista));else{grupo=[o];soltar()}}else grupo.push(o);soltar();caja.replaceChildren(frag)}

// certificados oficiales de una categoría
function certs(s){const w=el('div','certs');for(const c of s.certs){const n=el('div','cert');if(c.img){const i=new Image;i.src=c.img;i.alt='';i.width=i.height=340;i.loading='lazy';n.append(i)}const d=el('div');d.append(letra('h3','',()=>tx(c,'titulo')),letra('p','',()=>tx(c,'texto')));
 if(/^https:/i.test(c.url)){const a=letra('a','',()=>t('verificar'));a.href=c.url;a.target='_blank';a.rel='noopener';d.append(a)}n.append(d);w.append(n)}return w}

const TEMAS=new Set(['claro','negro','cielo']);
let cajas=[],espia=[],modo='mejor',abrir={};
// por fecha: un grupo por mes, lo nuevo arriba; lo aproximado y lo que no tiene fecha al final
function meses(){const g=new Map,sin=new Set(D.secciones.filter(s=>s.cajon).map(s=>s.id));for(const o of D.obras){if(o.oculta||sin.has(o.sec))continue;const k=o.fecha?o.fecha.padEnd(7,'-00')+(o.aprox?'a':'b'):'';g.has(k)?g.get(k).push(o):g.set(k,[o])}
 return[...g].sort((a,b)=>a[0]<b[0]?1:-1).map(([k,lista])=>({id:'f-'+(k||'x'),lista,abierta:true,tema:'claro',nombre:()=>{if(!k)return[t('nada')];const s=mes({fecha:lista[0].fecha},'long').split(' ');return[s[0][0].toUpperCase()+s[0].slice(1),[s[1],lista[0].aprox&&t('antes')].filter(Boolean).join(' ')]}}))}
function secciones(){const zona=$('#lista');espia.forEach(o=>o.disconnect());espia=[];cajas=[];abrir={};zona.replaceChildren();
 for(const s of modo==='fecha'?meses():D.secciones){const lista=s.lista||D.obras.filter(o=>o.sec===s.id&&!o.oculta);if(!lista.length)continue;
  const n=el('section','sec '+(TEMAS.has(s.tema)?s.tema:'claro')+(s.cajon?' cajon':'')+(s.lista?' mes':''));n.id=s.id;
  const cab=el('button','cab');cab.setAttribute('aria-expanded',!!s.abierta);cab.setAttribute('aria-controls','c-'+s.id);
  const mando=el('span','mando'),as=el('span','asoma');lista.slice(0,innerWidth<560?2:4).forEach((o,i)=>{const im=new Image;im.loading='lazy';im.src=ruta(o.id,'s',o.ext);im.alt='';im.style.setProperty('--i',i);as.append(im)});mando.append(as,el('span','bola'));
  const h=di(el('h2'),n=>{const [a,b]=s.nombre?s.nombre():[tx(s,'titulo'),s.cajon?String(lista.length):lado.matches&&tx(s,'texto')];n.replaceChildren(a);if(b)n.append(' ',el('small','',b))});cab.append(h,mando);
  const caja=el('div','caja'+(s.abierta?'':' cerrada'));caja.id='c-'+s.id;const d=el('div');if(s.texto)d.append(letra('p','texto',()=>tx(s,'texto')));const g=el('div','grilla');if(s.certs?.length)d.append(certs(s));d.append(g);caja.append(d);n.append(cab,caja);zona.append(n);
  // de lado, plegar corre lo que sigue en vez de saltar
  const poner=x=>{if(x===(cab.getAttribute('aria-expanded')==='true'))return;const sig=[],L=n=>n.getBoundingClientRect().left;if(lado.matches){for(let q=n.nextElementSibling;q;q=q.nextElementSibling)sig.push([q,L(q)]);sig.push([$('.cierre'),L($('.cierre'))])}
   pliega(x);if(!lado.matches)return;if(!x&&L(n)<0)scrollTo(scrollX+L(n),0);if(calma)return;
   for(const [q,a] of sig){const d=Math.max(-innerWidth,Math.min(innerWidth,a-L(q)));if(Math.abs(d)>1)q.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'})}if(x)d.animate([{opacity:0,transform:'translateX(-36px)'},{opacity:1,transform:'none'}],{duration:460,delay:60,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})};
  const pliega=x=>{cab.setAttribute('aria-expanded',x);caja.classList.toggle('cerrada',!x);if(x)acomodar(g,lista,s.cajon,true)};cab.onclick=()=>poner(cab.getAttribute('aria-expanded')!=='true');abrir[s.id]=()=>poner(true);
  acomodar(g,lista,s.cajon,true);cajas.push([g,lista,s.cajon]);
  const a=$(`.nav-l a[href="#${CSS.escape(s.id)}"]`);if(a){const ob=new IntersectionObserver(e=>{const x=e[0].isIntersecting;a.classList.toggle('aqui',x);if(x)a.parentNode.scrollTo({left:a.offsetLeft-a.parentNode.offsetLeft-24,behavior:calma?'auto':'smooth'})},{rootMargin:lado.matches?'0px -54% 0px -45%':'-45% 0px -54% 0px'});ob.observe(n);espia.push(ob)}}}
function menu(){const m=$('.nav-l');for(const s of D.secciones)if(!s.cajon&&D.obras.some(o=>o.sec===s.id&&!o.oculta)){const a=letra('a','',()=>tx(s,'titulo'));a.href='#'+s.id;a.onclick=()=>{if(modo!=='mejor')vistaA('mejor',true);abrir[s.id]?.()};m.append(a)}
 let r;new ResizeObserver(()=>{clearTimeout(r);r=setTimeout(()=>{const z=$('#lista'),a=fotoDe(z);cajas.forEach(c=>acomodar(...c));viaja(z,a)},70)}).observe($('#lista'));
 const v=$('.orden');di(v,n=>n.setAttribute('aria-label',t('orden')));for(const k of['mejor','fecha']){const b=letra('button','',()=>t(k));b.dataset.m=k;b.setAttribute('aria-pressed',k===modo);b.onclick=()=>vistaA(k);v.append(b)}
 v.hidden=!D.obras.some(o=>o.fecha&&!o.oculta)}
function vistaA(k,ya){if(k===modo)return;modo=k;$('.orden').dataset.m=k;for(const b of $('.orden').children)b.setAttribute('aria-pressed',b.dataset.m===k);document.querySelectorAll('.nav-l .aqui').forEach(a=>a.classList.remove('aqui'));const z=$('#lista');
 if(ya||calma)return secciones();const a=fotoDe(z);secciones();viaja(z,a)}
// letrero de web en proceso, pintado sobre el prado
function letrero(){const n=$('.letrero');if(!D.sitio.aviso)return n.remove();di(n,n=>n.textContent=tx(D.sitio,'aviso'))}
function idioma(){const b=$('.idioma'),pon=x=>{L=x;raiz.lang=x;document.title=`${D.sitio.nombre}, ${t('dibujos')}`;textos=textos.filter(([n])=>n.isConnected);for(const [n,f] of textos)f(n)};
 di(b,n=>{n.textContent=t('ab');n.setAttribute('aria-label',t('otro'));n.title=t('otro')});di($('.saltar'),n=>n.textContent=t('saltar'));di($('.nav'),n=>n.setAttribute('aria-label',t('menu')));for(const b of document.querySelectorAll('.compartir')){di(b,n=>{n.setAttribute('aria-label',t('compartir'));if(!n.querySelector('svg'))n.textContent=t('compartir')});b.onclick=()=>compartir()}letrero();
 b.onclick=()=>{const x=L==='es'?'en':'es';try{localStorage.idioma=x}catch{}const q=new URL(location);if(q.searchParams.has('lang')){q.searchParams.set('lang',x);history.replaceState(history.state,'',q)}
  if(calma)return pon(x);const ns=['.letrero','.entrada','#obras','.fin','.nav-l'].map(q=>$(q)).filter(Boolean);Promise.all(ns.map(n=>n.animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).finished)).then(as=>{pon(x);as.forEach(a=>a.cancel());ns.forEach(n=>n.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'}))})}}

function portada(){const S=D.sitio,h=$('.nombre');$('.marca').textContent=S.nombre;document.title=`${S.nombre}, ${t('dibujos')}`;h.textContent=S.nombre;raiz.style.setProperty('--n',Math.max(6,S.nombre.length));
 for(const k of['intro','sobre','comisiones'])S[k]?di($('.'+k),n=>n.textContent=tx(S,k)):$('.'+k).remove();S.equipo?di($('.equipo'),n=>n.textContent=`${t('trabajo')} ${tx(S,'equipo')}`):$('.equipo').remove();di($('.sigue'),n=>n.textContent=t('sigue'));turnos();
 for(const l of S.enlaces||[])if(/^(https?:|mailto:)/i.test(l.url)){const li=el('li'),a=el('a','',l.texto);a.href=l.url;a.rel='me noopener';a.target='_blank';li.append(a);$('.enlaces').append(li)}
 Promise.race([Promise.all([document.fonts.load('100px Dela'),$('.capa').decode().catch(()=>{})]),new Promise(r=>setTimeout(r,2500))]).then(()=>raiz.classList.add('listo'));
 new IntersectionObserver(e=>raiz.classList.toggle('bajo',!e[0].isIntersecting),{rootMargin:'-220px 0px 0px'}).observe($('.portada'))}

// la portada cambia sola; tocar una raya elige esa pintura y la deja quieta
function turnos(){const P=$('.portada'),capas=$('.capas'),fija=$('.capa',capas),obras=D.obras.filter(o=>o.portada&&!o.oculta);if(!obras.length)return;
 const caras=obras.map(o=>o.id==='prado'?fija:null),z=$('.turnos');let i=Math.max(0,obras.findIndex(o=>o.id==='prado')),sola=!calma,vis=true,tm,pide=0;
 const cara=k=>{if(caras[k])return caras[k];const o=obras[k],n=imagen(o,Math.round(Math.max(capas.clientWidth,capas.clientHeight*o.w/o.h)),'');n.loading='eager';n.className='capa fuera';n.style.objectPosition=o.foco||'50% 40%';capas.append(n);return caras[k]=n};
 const marca=()=>[...z.children].forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);b.classList.toggle('corre',k===i&&sola&&vis)});
 const espera=()=>{clearTimeout(tm);if(sola&&vis&&obras.length>1&&!document.hidden){tm=setTimeout(()=>ir((i+1)%obras.length),7000);setTimeout(()=>sola&&vis&&raiz.classList.contains('listo')&&cara((i+1)%obras.length),2500)}marca()};
 const ir=async k=>{const n=cara(k),q=++pide;try{await n.decode()}catch{}if(q!==pide)return;i=k;fija.classList.toggle('fuera',n!==fija);for(const c of caras)c?.classList.toggle('fuera',c!==n);P.classList.toggle('luz',n!==fija);espera()};
 if(obras.length>1)obras.forEach((o,k)=>{const b=el('button');di(b,n=>n.setAttribute('aria-label',t('portada',tx(o,'titulo')||t('sint'))));b.onclick=()=>{sola=false;ir(k)};z.append(b)});
 if(!caras.includes(fija))ir(0);else espera();
 new IntersectionObserver(e=>{vis=e[0].isIntersecting;espera()},{threshold:.15}).observe(P);document.addEventListener('visibilitychange',espera)}

// recorrido de lado: la rueda, el teclado y el menú mueven la página en horizontal
{let x=0,meta=0,anda=0,ult=0;const tope=()=>raiz.scrollWidth-innerWidth,paso=h=>{if(!anda)return;const dt=Math.min(50,h-ult||8);ult=h;x+=(meta-x)*(1-Math.exp(-dt/(anda===2?170:85)));if(Math.abs(meta-x)<.6){x=meta;anda=0}scrollTo(x,0);if(anda)requestAnimationFrame(paso)};
 const ir=(m,modo=1)=>{if(!anda)x=scrollX;meta=Math.max(0,Math.min(tope(),m));if(calma){x=meta;return scrollTo(x,0)}const ya=anda;anda=modo;if(!ya){ult=performance.now();requestAnimationFrame(paso)}};
 const libre=()=>lado.matches&&!document.body.classList.contains('quieto');
 addEventListener('wheel',e=>{if(!libre()||e.ctrlKey)return;if(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey){anda=0;return}e.preventDefault();ir((anda?meta:scrollX)+e.deltaY*(e.deltaMode?36:1)*1.15)},{passive:false});
 addEventListener('pointerdown',()=>anda=0,{passive:true});
 addEventListener('keydown',e=>{if(!libre()||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input'))return;const p=innerWidth*.8,b=anda?meta:scrollX,s=e.key===' '&&!e.target.closest('button,a')?e.shiftKey?-p:p:{ArrowRight:240,ArrowDown:240,ArrowLeft:-240,ArrowUp:-240,PageDown:p,PageUp:-p,Home:-1e6,End:1e6}[e.key];if(s){e.preventDefault();ir(b+s)}});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||!libre())return;const n=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(!n)return;e.preventDefault();history.replaceState(history.state,'',a.hash);ir(n.getBoundingClientRect().left+scrollX-(n.matches('.negro,.cielo')?parseFloat(getComputedStyle(n).marginLeft):0),2);n.tabIndex=-1;n.focus({preventScroll:true})});
 lado.addEventListener('change',()=>{anda=0;secciones();scrollTo(0,0)})}

let sy=scrollY;addEventListener('scroll',()=>{const y=scrollY;if(Math.abs(y-sy)>6){raiz.classList.toggle('baja',y>sy);sy=y}},{passive:true});
const elige=()=>{const q=new URLSearchParams(location.search).get('lang');if(T[q])return q;try{if(T[localStorage.idioma])return localStorage.idioma}catch{}return(navigator.languages||[navigator.language]).some(x=>/^es/i.test(x))?'es':'en'};
L=elige();raiz.lang=L;D=await datos();idioma();portada();menu();secciones();
const suya=o=>ver(D.obras.filter(x=>x.sec===o.sec&&!x.oculta),o);
// un dibujo compartido abre directo
{const id=new URLSearchParams(location.search).get('d'),o=id&&D.obras.find(x=>x.id===id&&!x.oculta);if(o){history.replaceState(null,'',location.pathname);suya(o)}}
// proteger los dibujos: sin menú de guardar, sin arrastrar, sin seleccionar
for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>{if(e.target.closest?.('.marco,.telon,.visor,.portada,.cierre,.asoma')||/^(IMG|VIDEO)$/.test(e.target.nodeName))e.preventDefault()});
if(location.hash.length>1)requestAnimationFrame(()=>document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({behavior:'instant'}));
