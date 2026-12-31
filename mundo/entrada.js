// prepara los cuadros con lo que haya en data.json y abre el lugar (mundo.js sale del skill pixelworld)
const $=q=>document.querySelector(q),q=new URLSearchParams(location.search);
let L;try{L=localStorage.idioma}catch{}L=q.get('lang')||L||((navigator.languages||[navigator.language]).some(x=>/^es/i.test(x))?'es':'en');
const T=L==='en'?{t:'3D gallery',s:'Back to the drawings',c:'Lighting the lanterns',v:'view larger',x:'Close',n:'Untitled',m:['Night','Dusk','Day'],h:['Drag to look around, click where you want to go. WASD also works, T changes the time of day','Drag to look around, tap where you want to go'],e:'This browser cannot open the clearing'}
 :{t:'galería 3D',s:'Volver a los dibujos',c:'Prendiendo los faroles',v:'ver en grande',x:'Cerrar',n:'Sin título',m:['Noche','Atardecer','Día'],h:['Arrastra para mirar y haz clic a donde quieras ir. También con WASD, y T cambia la hora','Arrastra para mirar y toca a donde quieras ir'],e:'Este navegador no puede abrir el claro'};
document.documentElement.lang=L;$('#salir').textContent=T.s;$('#velo p').textContent=T.c;
const g=$('#g'),ver=$('#ver'),cierra=$('#g button');cierra.textContent=T.x;cierra.onclick=()=>g.close();let abierto=0;g.onclick=e=>{if(e.target!==$('#g p')&&performance.now()-abierto>450)g.close()};
g.addEventListener('close',()=>{window.__pausa=false;$('#g img').removeAttribute('src')});
for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>e.preventDefault());
const toca=c=>{window.__pausa=true;const i=$('#g img');i.src=c.src;i.alt=c.titulo;const n=new Image;n.onload=()=>{if(g.open)i.src=n.src};n.src=c.grande;$('#g p').textContent=c.titulo;ver.hidden=true;abierto=performance.now();g.showModal()};
const falla=()=>{$('#velo p').textContent=T.e;$('#b').hidden=true};
try{
 let D,urls={};if(q.has('borrador')){const b=await(await import('../assets/borrador.js')).leer().catch(()=>0);if(b){D=b.data;for(const [r,f] of Object.entries(b.archivos))urls[r]=URL.createObjectURL(f);$('#salir').href='../?borrador=1'}}
 D||=await(await fetch('../data.json')).json();const C=D.secciones.find(s=>s.mundo)||{};if(C.oculta&&!q.has('borrador')){location.replace('../');await new Promise(()=>{})}
 const fuera=new Set(D.secciones.filter(s=>s.oculta||s.cajon).map(s=>s.id)),img=(x,t)=>urls[`art/${x.id}-${t}.${x.ext}`]||`../art/${x.id}-${t}.${x.ext}`,o=D.obras.filter(o=>!o.oculta&&!fuera.has(o.sec)&&o.ext).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')),vistos=new Set,elige=(f,n)=>{for(const x of o.filter(f)){if(n<1)break;if(!vistos.has(x)){vistos.add(x);n--}}};
 // si el artista eligió cuáles colgar, esas y en su orden; si no,
 for(const id of C.obras||[]){const x=D.obras.find(x=>x.id===id&&!x.oculta&&x.ext);if(x&&vistos.size<10)vistos.add(x)}
 if(!vistos.size){// primero las de portada, luego lo más nuevo de cada sección hasta diez
 elige(o=>o.portada,6);const S=[...new Set(o.map(x=>x.sec))];for(let k=0;vistos.size<Math.min(10,o.length);k++)elige(x=>x.sec===S[k%S.length],1)}
 window.CUADROS=[...vistos].map(x=>({src:img(x,'m'),grande:img(x,'l'),w:x.w,h:x.h,titulo:(L==='en'&&x.titulo_en)||x.titulo||''}));
 document.title=`${D.sitio.nombre}, ${(L==='en'&&C.titulo_en||C.titulo||T.t).toLowerCase()}`;let act=null;
 window.MUNDO={hora:+C.hora||0,textos:T.h,toca,mira:c=>{act=c;ver.hidden=!c;if(c){ver.textContent=`${c.titulo||T.n}, ${T.v}`;$('#h').style.opacity=0}},listo:()=>$('#velo').classList.add('ya')};window.HORAS=T.m;ver.onclick=()=>act&&toca(act);
 if(!document.createElement('canvas').getContext('webgl2'))throw 0;
 if(q.has('test'))$('#velo').className='ya';
 await import('./mundo.js');
}catch(e){falla();throw e}
