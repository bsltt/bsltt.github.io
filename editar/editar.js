import * as B from '../assets/borrador.js';import {publicar} from './publicar.js';
const REPO='bsltt/bsltt.github.io',API=globalThis.__API||'https://api.github.com';
const $=q=>document.querySelector(q),copia=x=>structuredClone(x),igual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const el=(t,p={},...h)=>{const n=document.createElement(t);for(const [k,v] of Object.entries(p))k in n?n[k]=v:n.setAttribute(k,v);n.append(...h.filter(x=>x!=null&&x!==false));return n};
const I={ar:'M12 19V5M6 11l6-6 6 6',ab:'M12 5v14M6 13l6 6 6-6',lapiz:'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',x:'M6 6l12 12M18 6 6 18',mas:'M12 5v14M5 12h14'};
const ico=(k,n,f)=>{const b=el('button',{className:'ic',onclick:f,ariaLabel:n,title:n});b.innerHTML=svg(k);return b},svg=k=>`<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${I[k]}"/></svg>`;
let llave=localStorage.llaveGaleria||'',D,base,sha,arch={},urls={},ocupado=false;
const api=async(m,r,c)=>{let x;try{x=await fetch(`${API}/repos/${REPO}${r?'/'+r:''}`,{method:m,cache:'no-store',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+llave},body:c&&JSON.stringify(c)})}catch{throw new Error('No hay conexión. Tus cambios siguen guardados en este teléfono.')}
 if(x.ok)return x.json();const e=new Error({401:'La llave ya no sirve. Pon una nueva.',403:'La llave no tiene permiso para guardar en la galería.',404:'La llave no ve tu galería. Revisa que elegiste el repositorio correcto.',409:'Algo cambió mientras publicabas. Intenta otra vez.',422:'GitHub no aceptó el cambio. Intenta otra vez.'}[x.status]||`GitHub respondió con error ${x.status}. Intenta otra vez.`);e.estado=x.status;throw e};
let ta;const aviso=(t,ms=3500)=>{const a=$('#aviso');(($('#hoja').open?$('#hoja'):document.body)).append(a);a.textContent=t;a.classList.add('si');clearTimeout(ta);ta=setTimeout(()=>a.classList.remove('si'),ms)};

/* entrar una sola vez */
function entrar(error){$('#barra').classList.remove('si');const cr=`https://github.com/settings/personal-access-tokens/new?name=Galeria&description=Editar+mi+portafolio&target_name=bsltt&expires_in=366&contents=write`;
 const i=el('input',{type:'password',autocomplete:'off',spellcheck:false,placeholder:'github_pat_…'}),b=el('button',{className:'fuerte'},'Entrar');
 b.onclick=async()=>{const v=i.value.trim();if(!v)return i.focus();b.disabled=true;b.textContent='Probando…';llave=v;try{await api('POST','git/blobs',{content:'ok',encoding:'utf-8'});localStorage.llaveGaleria=v;navigator.storage?.persist?.();await abrir()}catch(e){llave='';aviso(e.message,6000);b.disabled=false;b.textContent='Entrar'}};
 $('#app').replaceChildren(el('div',{className:'entrar'},el('img',{src:'../assets/enri-serio.webp',alt:''}),el('h1',{},'Editar mi galería'),el('p',{},error||'La primera vez necesitas una llave de GitHub. Se guarda en este teléfono y no te la vuelve a pedir.'),
  el('ol',{},el('li',{},'Toca "Crear llave".'),el('li',{},'En "Repository access" elige "Only select repositories" y marca bsltt.github.io.'),el('li',{},'Baja, crea la llave, cópiala y pégala aquí.')),
  el('a',{className:'suave',href:cr,target:'_blank',rel:'noopener'},'Crear llave'),el('label',{className:'c'},'Llave',i),b))}

async function abrir(){$('#aviso').classList.remove('si');const r=await api('GET','contents/data.json?ref=main'),viva=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(r.content.replace(/\s/g,'')),c=>c.charCodeAt(0))));
 const b=await B.leer().catch(()=>null);if(b&&!igual(b.data,b.base)){({data:D,base,sha}=b);arch=b.archivos}else{D=viva;base=copia(viva);sha=r.sha;arch={}}
 for(const [k,f] of Object.entries(arch))urls[k]=URL.createObjectURL(f);pintar()}

let tg,guardando=Promise.resolve();const guardar=()=>guardando=guardando.then(()=>B.guardar({data:D,base,sha,archivos:arch})).catch(()=>aviso('No queda espacio en el teléfono para guardar el borrador.',6000));
const cambios=()=>{const m=d=>new Map(d.obras.map(o=>[o.id,JSON.stringify(o)])),a=m(base),b=m(D);let n=0;for(const [k,v] of b)if(a.get(k)!==v)n++;for(const k of a.keys())if(!b.has(k))n++;const c=d=>d.obras.map(o=>o.id);if(!igual(c(base).filter(i=>b.has(i)),c(D).filter(i=>a.has(i))))n++;return n+!igual(base.sitio,D.sitio)+!igual(base.secciones,D.secciones)};
function barra(){const n=cambios(),b=$('#barra');b.classList.toggle('si',n>0);b.inert=!n||ocupado;if(!ocupado)b.querySelector('p').textContent=n===1?'1 cambio sin publicar':`${n} cambios sin publicar`}
const toco=()=>{clearTimeout(tg);tg=setTimeout(guardar,250);barra()};addEventListener('pagehide',()=>D&&guardar());
const src=(id,ext,t='s')=>{const r=`art/${id}-${t}.${ext}`;return urls[r]||'../'+r};

function pintar(){const y=scrollY,app=$('#app');app.replaceChildren(el('div',{className:'tapa'},el('h1',{},'Mi galería'),el('a',{className:'suave',href:'../?borrador=1',onclick:async e=>{e.preventDefault();await guardar();location.href='../?borrador=1'}},'Ver la web')),el('p',{},'Toca un dibujo para editarlo. Mantenlo presionado para moverlo.'));
 D.secciones.forEach((s,i)=>{const os=D.obras.filter(o=>o.sec===s.id),g=el('div',{className:'g'});g.dataset.sec=s.id;
  const inp=el('input',{type:'file',accept:'image/*',multiple:true,ariaLabel:'Subir dibujos a '+s.titulo,onchange:()=>{subir([...inp.files],s.id);inp.value=''}}),m=el('label',{className:'mas'});m.innerHTML=svg('mas');m.append('Subir',inp);g.append(m);
  for(const o of os){const b=el('button',{className:'mini'+(o.oculta?' oculta':''),ariaLabel:'Editar '+(o.titulo||'dibujo sin título'),onclick:()=>editar(o.id)},el('img',{src:src(o.id,o.ext),alt:'',loading:'lazy',draggable:false}),o.oculta?el('span',{},'Oculto'):o.titulo?null:el('span',{},'Sin título'));b.dataset.id=o.id;g.append(b)}
  const mv=d=>()=>{D.secciones.splice(i+d,0,D.secciones.splice(i,1)[0]);pintar();toco()};
  app.append(el('section',{},el('div',{className:'sc'},el('h2',{},s.titulo,el('small',{},String(os.length))),i>0&&ico('ar','Subir sección',mv(-1)),i<D.secciones.length-1&&ico('ab','Bajar sección',mv(1)),ico('lapiz','Editar sección',()=>seccion(s))),g))});
 app.append(el('div',{className:'pie'},el('button',{className:'suave',onclick:()=>{const s={id:'s'+Date.now().toString(36),titulo:'Nueva',texto:'',abierta:true,tema:'claro'};D.secciones.push(s);pintar();toco();seccion(s)}},'Nueva sección'),el('button',{className:'suave',onclick:sitio},'Textos y enlaces')));
 scrollTo(0,y);barra()}

/* hojas */
const H=$('#hoja');function hoja(t,...h){H.replaceChildren(el('div',{className:'h'},el('header',{},el('h2',{},t),el('button',{className:'fuerte',onclick:()=>H.close()},'Listo')),...h));if(!H.open){H.showModal();history.pushState({h:1},'')}H.scrollTop=0}
H.addEventListener('close',()=>{if(history.state?.h)history.back();document.body.append($('#aviso'));pintar()});H.addEventListener('click',e=>e.target===H&&H.close());addEventListener('popstate',()=>H.open&&H.close());
const campo=(o,k,n,p={})=>{const i=el(p.largo?'textarea':'input',{value:o[k]||'',rows:2,maxLength:p.max||400,placeholder:p.pista||'',...(p.tipo?{type:p.tipo}:{})});i.oninput=()=>{o[k]=i.value;toco()};return el('label',{className:'c'},n,i)};
const llavecita=(v,n,d,f)=>{const i=el('input',{type:'checkbox',checked:!!v});i.setAttribute('role','switch');i.onchange=()=>{f(i.checked);toco()};return el('label',{className:'s'},el('span',{},n,el('small',{},d)),i)};
const doble=(t,seg,f)=>{const b=el('button',{className:'suave malo'},t);let s;b.onclick=()=>{if(s)return f();s=1;b.textContent=seg;setTimeout(()=>{s=0;b.textContent=t},3500)};return b};
const archivo=(t,f)=>{const i=el('input',{type:'file',accept:'image/*',onchange:()=>i.files[0]&&f(i.files[0])});return el('label',{className:'suave arch'},t,i)};
const pon=(o,k,v)=>{if(v)o[k]=v;else delete o[k]};
function editar(id){const o=D.obras.find(x=>x.id===id);if(!o)return;const sel=el('select',{onchange:()=>{o.sec=sel.value;toco()}},...D.secciones.map(s=>el('option',{value:s.id,selected:s.id===o.sec},s.titulo)));
 const mover=d=>{const h=D.obras.filter(x=>x.sec===o.sec),i=h.indexOf(o),j=d==='i'?0:i+d,k=h[j];if(!k||k===o)return aviso(d===1?'Ya es el último':'Ya es el primero');D.obras.splice(D.obras.indexOf(o),1);D.obras.splice(D.obras.indexOf(k)+(d===1?1:0),0,o);toco();aviso(`Ahora es el ${j+1} de ${h.length}`)};
 const cambia=(f,k)=>trabaja(async()=>{const n=await preparar(f);if(k==='antes'){o.antes=n.id;o.antesExt=n.ext}else{const viejo=o.id;Object.assign(o,n);id=n.id;soltarArch(viejo)}toco();editar(id)});
 hoja('Dibujo',el('img',{src:src(o.id,o.ext,'m'),alt:''}),campo(o,'titulo','Título',{max:80}),campo(o,'desc','Descripción',{largo:1,max:240}),el('label',{className:'c'},'Sección',sel),
  el('div',{className:'f'},el('button',{className:'suave',onclick:()=>mover('i')},'Primero'),el('button',{className:'suave',onclick:()=>mover(-1)},'Antes'),el('button',{className:'suave',onclick:()=>mover(1)},'Después')),
  llavecita(o.grande,'Grande','Ocupa una fila entera',v=>pon(o,'grande',v)),llavecita(o.oculta,'Oculto','No se ve en la web',v=>pon(o,'oculta',v)),
  el('div',{className:'f'},archivo('Cambiar imagen',f=>cambia(f)),o.antes?el('button',{className:'suave',onclick:()=>{soltarArch(o.antes);delete o.antes;delete o.antesExt;toco();editar(id)}},'Quitar el "antes"'):archivo('Agregar un "antes"',f=>cambia(f,'antes')),
   doble('Borrar','Toca otra vez para borrar',()=>{D.obras=D.obras.filter(x=>x!==o);soltarArch(o.id);if(o.antes)soltarArch(o.antes);toco();H.close()})))}
const soltarArch=id=>{for(const k of Object.keys(arch))if(k.startsWith(`art/${id}-`))delete arch[k]};
function seccion(s){const n=D.obras.filter(o=>o.sec===s.id).length;hoja('Sección',campo(s,'titulo','Nombre',{max:24}),campo(s,'texto','Texto corto',{largo:1,max:240}),llavecita(s.abierta,'Abierta al entrar','Si no, sale cerrada y se toca para ver',v=>s.abierta=v),llavecita(s.tema==='negro','Fondo negro','Como la de Enri',v=>s.tema=v?'negro':'claro'),
 n?el('p',{},`Para borrar la sección, primero mueve o borra sus ${n} dibujos.`):doble('Borrar sección','Toca otra vez para borrar',()=>{D.secciones=D.secciones.filter(x=>x!==s);toco();H.close()}))}
function sitio(){const S=D.sitio;S.enlaces||=[];hoja('Textos',campo(S,'nombre','Nombre',{max:18}),campo(S,'intro','Frase de entrada',{largo:1}),campo(S,'pista','Pista de la nariz',{max:40}),campo(S,'sobre','Sobre mí',{largo:1}),el('h2',{},'Enlaces'),
 ...S.enlaces.map((l,i)=>el('div',{className:'par'},campo(l,'texto','Nombre',{max:30}),campo(l,'url','Dirección',{tipo:'url',pista:'https://'}),ico('x','Quitar enlace',()=>{S.enlaces.splice(i,1);toco();sitio()}))),el('button',{className:'suave',onclick:()=>{S.enlaces.push({texto:'',url:'https://'});toco();sitio()}},'Agregar enlace'),
 doble('Olvidar la llave en este teléfono','Toca otra vez para olvidarla',()=>{delete localStorage.llaveGaleria;llave='';H.close();entrar()}))}

/* imágenes: 3 tamaños hechos en el teléfono */
const trabaja=async f=>{ocupado=true;barra();try{await f()}catch(e){aviso(e.message||'Algo falló. Intenta otra vez.',6000)}ocupado=false;barra()};
async function abrirImg(f){try{return await createImageBitmap(f,{imageOrientation:'from-image'})}catch{const i=new Image,u=URL.createObjectURL(f);i.src=u;try{await i.decode();return i}catch{throw new Error(`No pude abrir "${f.name}". Prueba con PNG o JPG.`)}finally{setTimeout(()=>URL.revokeObjectURL(u),5000)}}}
async function preparar(f){const im=await abrirImg(f),W=im.width||im.naturalWidth,Hh=im.height||im.naturalHeight,id='o'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),r={};let ext='webp',ant=im,w0,h0;
 const lz=(o,w,h)=>{const c=el('canvas',{width:w,height:h}),x=c.getContext('2d',{willReadFrequently:w<100});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.imageSmoothingQuality='high';x.drawImage(o,0,0,w,h);return c},blob=(c,t,q)=>new Promise(ok=>c.toBlob(ok,t,q));
 for(const [t,m,q] of[['l',2400,.84],['m',1200,.8],['s',560,.76]]){const e=Math.min(1,m/Math.max(W,Hh)),w=Math.max(1,Math.round(W*e)),h=Math.max(1,Math.round(Hh*e));let c=ant;if(!w0){w0=w;h0=h}
  // bajar por mitades deja la línea más limpia
  while((c.width||W)>w*2)c=lz(c,Math.round((c.width||W)/2),Math.round((c.height||Hh)/2));c=lz(c,w,h);let b=ext==='webp'?await blob(c,'image/webp',q):null;if(!b||b.type!=='image/webp'){ext='jpg';b=await blob(c,'image/jpeg',q)}if(!b)throw new Error('La imagen es demasiado grande para este teléfono.');r[t]=b;ant=c}
 const p=lz(ant,48,48).getContext('2d').getImageData(0,0,48,48).data,s=[0,0,0],bins=Array.from({length:12},()=>[0,0,0,0]);for(let i=0;i<p.length;i+=4){const [a,b,c]=[p[i],p[i+1],p[i+2]],M=Math.max(a,b,c),d=M-Math.min(a,b,c);s[0]+=a;s[1]+=b;s[2]+=c;if(M<90||!d)continue;let hu=M===a?((b-c)/d+6)%6:M===b?(c-a)/d+2:(a-b)/d+4;const k=(d/M)**2*M,g=bins[Math.min(11,Math.floor(hu*2))];g[0]+=k;[a,b,c].forEach((v,j)=>g[j+1]+=v*k)}
 const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),g=bins.sort((a,b)=>b[0]-a[0])[0];for(const t in r){const k=`art/${id}-${t}.${ext}`;arch[k]=r[t];urls[k]=URL.createObjectURL(r[t])}im.close?.();
 return{id,w:w0,h:h0,ext,c:hex(s.map(v=>v/2304)),v:g[0]>9000?hex(g.slice(1).map(v=>v/g[0])):undefined}}
const subir=(fs,sec)=>trabaja(async()=>{let u,n=0,mal=[];for(const f of fs){aviso(fs.length>1?`Preparando ${++n} de ${fs.length}`:'Preparando dibujo…',60000);try{const p=await preparar(f);if(!p.v)delete p.v;u={...p,sec,titulo:'',desc:''};const i=D.obras.findIndex(o=>o.sec===sec);D.obras.splice(i<0?D.obras.length:i,0,u);toco();pintar()}catch(e){mal.push(e.message)}}
 aviso(mal[0]||(fs.length>1?`${fs.length} dibujos listos. Toca cada uno para ponerle título.`:'Listo. Ponle título.'),mal[0]?6000:3500);if(fs.length===1&&u)editar(u.id)});

/* mantener presionado y arrastrar */
let dr,esp,solto=-1e9;addEventListener('click',e=>{if(performance.now()-solto<120){e.stopPropagation();e.preventDefault()}},true);const app=$('#app');app.addEventListener('contextmenu',e=>e.target.closest('.mini')&&e.preventDefault());
document.addEventListener('touchmove',e=>dr&&e.preventDefault(),{passive:false});
app.addEventListener('pointerdown',e=>{const m=e.target.closest('.mini');if(!m||e.button||ocupado)return;const x=e.clientX,y=e.clientY;clearTimeout(esp?.t);esp={x,y,m,id:e.pointerId,t:setTimeout(()=>toma(x,y),e.pointerType==='mouse'?180:330)}});
function toma(x,y){const m=esp.m,r=m.getBoundingClientRect(),v=m.cloneNode(true);v.classList.add('vuela');v.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(v);m.classList.add('hueco');navigator.vibrate?.(15);dr={m,v,dx:x-r.left,dy:y-r.top,x,y};rueda()}
function rueda(){if(!dr)return;const b=90,v=dr.y<b?dr.y-b:dr.y>innerHeight-b-60?dr.y-innerHeight+b+60:0;if(v){scrollBy(0,v*.16);coloca()}requestAnimationFrame(rueda)}
function coloca(){const {m,x,y}=dr,q=document.elementFromPoint(x,y)?.closest('.mini,.g');if(!q||q===m)return;const hs=[...document.querySelectorAll('.mini:not(.vuela)')],a=new Map(hs.map(h=>[h,h.getBoundingClientRect()]));
 if(q.classList.contains('g')){if(q===m.parentNode&&q.lastElementChild===m)return;const u=q.lastElementChild.getBoundingClientRect();if(q===m.parentNode&&y<u.bottom&&!(y>u.top&&x>u.right))return;q.append(m)}else{const r=q.getBoundingClientRect();if(m.parentNode===q.parentNode){const s=[...q.parentNode.children];s.indexOf(m)<s.indexOf(q)?q.after(m):q.before(m)}else x>r.left+r.width/2?q.after(m):q.before(m)}
 for(const h of hs){const r=h.getBoundingClientRect(),o=a.get(h);if(h!==m&&(r.x!==o.x||r.y!==o.y))h.animate([{transform:`translate(${o.x-r.x}px,${o.y-r.y}px)`},{transform:'none'}],{duration:260,easing:'cubic-bezier(.16,1,.3,1)'})}}
addEventListener('pointermove',e=>{if(!dr){if(esp&&Math.hypot(e.clientX-esp.x,e.clientY-esp.y)>9){clearTimeout(esp.t);esp=null}return}dr.x=e.clientX;dr.y=e.clientY;dr.v.style.left=e.clientX-dr.dx+'px';dr.v.style.top=e.clientY-dr.dy+'px';coloca()});
const fin=()=>{clearTimeout(esp?.t);esp=null;if(!dr)return;dr.v.remove();dr=null;solto=performance.now();const n=[];document.querySelectorAll('.g').forEach(g=>g.querySelectorAll('.mini').forEach(m=>{const o=D.obras.find(x=>x.id===m.dataset.id);o.sec=g.dataset.sec;n.push(o)}));D.obras=n.concat(D.obras.filter(o=>!n.includes(o)));toco();setTimeout(pintar,30)};addEventListener('pointerup',fin);addEventListener('pointercancel',fin);

/* publicar */
$('#descartar').onclick=()=>{hoja('¿Descartar?',el('p',{},'Se pierden los cambios sin publicar de este teléfono. La web queda como está.'),el('button',{className:'fuerte',onclick:async()=>{await guardando;await B.borrar();D=copia(base);arch={};H.close()}},'Sí, descartar'))};
async function lanzar(forzar){const p=$('#barra p');ocupado=true;barra();p.textContent='Publicando…';let r;const rev=Date.now();
 try{const data={...copia(D),rev};data.sitio.enlaces=(data.sitio.enlaces||[]).filter(l=>l.texto&&/^(https?:\/\/.+\..|mailto:.+@)/i.test(l.url));r=await publicar({api,data,base,sha,archivos:arch,forzar,avance:(a,b)=>b&&(p.textContent=`Subiendo ${a} de ${b}`)});
  D=data;base=copia(data);sha=r.sha;arch={};clearTimeout(tg);await guardando;await B.borrar().catch(()=>{});ocupado=false;pintar();aviso('Guardado. En un minuto lo ven todos.',90000);
  for(let i=0;i<40;i++){await new Promise(o=>setTimeout(o,4000));try{const j=await(await fetch('../data.json?r='+Date.now(),{cache:'no-store'})).json();if(j.rev>=rev){aviso('Ya está en vivo para todos.',5000);break}}catch{}}
 }catch(e){ocupado=false;barra();if(e.conflicto)hoja('La web cambió',el('p',{},'Alguien publicó desde otro teléfono o PC después de que empezaste a editar.'),el('button',{className:'fuerte',onclick:()=>{H.close();lanzar(true)}},'Publicar lo mío encima'),el('button',{className:'suave',onclick:async()=>{await B.borrar();location.reload()}},'Quedarme con la otra versión'));
  else if(e.estado===401){delete localStorage.llaveGaleria;await guardar();entrar(e.message+' Tus cambios siguen guardados.')}else aviso(e.message,7000)}}
$('#publicar').onclick=()=>lanzar(false);

if(!llave)entrar();else abrir().catch(e=>{if(e.estado===401)entrar(e.message);else $('#app').replaceChildren(el('div',{className:'entrar'},el('h1',{},'No pude abrir'),el('p',{},e.message),el('button',{className:'fuerte',onclick:()=>location.reload()},'Intentar otra vez'),el('button',{className:'suave',onclick:()=>entrar()},'Usar otra llave')))});
