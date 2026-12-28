// prepara los cuadros con lo que haya en data.json y abre el lugar (mundo.js sale del skill pixelworld)
const $=q=>document.querySelector(q),q=new URLSearchParams(location.search);
let L;try{L=localStorage.idioma}catch{}L=q.get('lang')||L||((navigator.languages||[navigator.language]).some(x=>/^es/i.test(x))?'es':'en');
const T=L==='en'?{t:'the clearing',s:'Back to the drawings',c:'Lighting the lanterns',v:'view larger',x:'Close',n:'Untitled',m:['Night','Dusk','Day'],h:['Walk with WASD, look with the mouse. T changes the time of day','Left thumb walks, right thumb looks'],e:'This browser cannot open the clearing'}
 :{t:'el claro',s:'Volver a los dibujos',c:'Prendiendo los faroles',v:'ver en grande',x:'Cerrar',n:'Sin título',m:['Noche','Atardecer','Día'],h:['Camina con WASD y mira con el mouse. T cambia la hora','Pulgar izquierdo camina, derecho mira'],e:'Este navegador no puede abrir el claro'};
document.documentElement.lang=L;$('#salir').textContent=T.s;$('#velo p').textContent=T.c;
const g=$('#g'),ver=$('#ver'),cierra=$('#g button');cierra.textContent=T.x;cierra.onclick=()=>g.close();let abierto=0;g.onclick=e=>{if(e.target!==$('#g p')&&performance.now()-abierto>450)g.close()};
g.addEventListener('close',()=>{window.__pausa=false;$('#g img').removeAttribute('src')});
for(const k of['contextmenu','dragstart','selectstart'])document.addEventListener(k,e=>e.preventDefault());
const toca=c=>{window.__pausa=true;const i=$('#g img');i.src=c.src;i.alt=c.titulo;const n=new Image;n.onload=()=>{if(g.open)i.src=n.src};n.src=c.src.replace('-m.','-l.');$('#g p').textContent=c.titulo;ver.hidden=true;abierto=performance.now();g.showModal()};
const falla=()=>{$('#velo p').textContent=T.e;$('#b').hidden=true};
try{
 const D=await(await fetch('../data.json')).json(),o=D.obras.filter(o=>!o.oculta&&o.sec!=='cajon'&&o.ext).sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')),vistos=new Set,elige=(f,n)=>{for(const x of o.filter(f)){if(n<1)break;if(!vistos.has(x)){vistos.add(x);n--}}};
 // primero las de portada, luego lo más nuevo de cada sección hasta diez
 elige(o=>o.portada,6);const S=[...new Set(o.map(x=>x.sec))];for(let k=0;vistos.size<Math.min(10,o.length);k++)elige(x=>x.sec===S[k%S.length],1);
 window.CUADROS=[...vistos].map(x=>({src:`../art/${x.id}-m.${x.ext}`,w:x.w,h:x.h,titulo:(L==='en'&&x.titulo_en)||x.titulo||''}));
 document.title=`${D.sitio.nombre}, ${T.t}`;let act=null;
 window.MUNDO={textos:T.h,toca,mira:c=>{act=c;ver.hidden=!c;if(c){ver.textContent=`${c.titulo||T.n}, ${T.v}`;$('#h').style.opacity=0}},listo:()=>$('#velo').classList.add('ya')};window.HORAS=T.m;ver.onclick=()=>act&&toca(act);
 if(!document.createElement('canvas').getContext('webgl2'))throw 0;
 if(q.has('test'))$('#velo').className='ya';
 await import('./mundo.js');
}catch(e){falla();throw e}
