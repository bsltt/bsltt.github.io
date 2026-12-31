// Gestos: mientras el dedo está abajo la pieza es el dedo (1:1); al soltar, un resorte con la velocidad que llevaba
export const calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const banda=(v,a,b)=>v<a?a+(v-a)*.25:v>b?b+(v-b)*.25:v;
export function muelle([x,y],[a,b],[vx,vy],paso,fin,k=420,c=36){if(calma){paso(a,b);fin?.();return()=>{}}
 let t=performance.now(),id;const f=n=>{const d=Math.min(.032,Math.max(0,(n-t)/1000))/4;t=n;for(let i=0;i<4;i++){vx+=((a-x)*k-vx*c)*d;vy+=((b-y)*k-vy*c)*d;x+=vx*d;y+=vy*d}
  if(Math.hypot(x-a,y-b)<.5&&Math.hypot(vx,vy)<12){paso(a,b);fin?.()}else{paso(x,y);id=requestAnimationFrame(f)}};id=requestAnimationFrame(f);return()=>cancelAnimationFrame(id)}
// velocidad de los últimos 90 ms, en px/s
export const ritmo=()=>{let m=[];return{pon(x,y){const t=performance.now();m.push([t,x,y]);while(m.length>2&&t-m[0][0]>90)m.shift()},da(){const a=m[0],b=m[m.length-1],d=b&&(performance.now()-a[0])/1000;return d>.004&&performance.now()-b[0]<70?[(b[1]-a[1])/d,(b[2]-a[2])/d]:[0,0]}}};
/* agarrar algo. busca(e) → {ya, capta} o nada. Con mouse arranca al mover; con el dedo, al mantener presionado (o enseguida si ya:true).
   Un solo dedo manda: los demás se ignoran. */
export function agarre(raiz,{busca,toma,mueve,suelta}){let p=null,fin=-1e9;const w=raiz.defaultView||raiz.ownerDocument.defaultView;
 const arranca=e=>{clearTimeout(p.t);p.on=1;try{p.capta.setPointerCapture(p.id)}catch{}if(p.dedo)navigator.vibrate?.(12);toma(p.h,p.x,p.y,e)};
 raiz.addEventListener('pointerdown',e=>{if(p||e.button||!e.isPrimary)return;const h=busca(e);if(!h)return;p={h,id:e.pointerId,x:e.clientX,y:e.clientY,dedo:e.pointerType!=='mouse',capta:h.capta||raiz,r:ritmo()};p.r.pon(p.x,p.y);if(p.dedo&&!h.ya)p.t=setTimeout(()=>arranca(e),260)});
 raiz.addEventListener('pointermove',e=>{if(!p||e.pointerId!==p.id)return;const x=e.clientX,y=e.clientY;if(!p.on){const d=Math.hypot(x-p.x,y-p.y);if(p.dedo&&!p.h.ya){if(d>9){clearTimeout(p.t);p=null}return}if(d<4)return;arranca(e)}p.r.pon(x,y);mueve(x,y,e)});
 const acaba=e=>{if(!p||e.pointerId!==p.id)return;clearTimeout(p.t);const q=p;p=null;if(!q.on)return;fin=performance.now();suelta(q.r.da(),e.type==='pointercancel')};
 raiz.addEventListener('pointerup',acaba);raiz.addEventListener('pointercancel',acaba);
 raiz.addEventListener('touchmove',e=>p?.on&&e.cancelable&&e.preventDefault(),{passive:false});
 // lo que se arrastró no cuenta como toque
 raiz.addEventListener('click',e=>{if(performance.now()-fin<120){e.stopImmediatePropagation();e.preventDefault()}},true);
 // mantener presionado nunca selecciona texto ni abre el menú del sistema
 for(const k of['selectstart','contextmenu','dragstart'])raiz.addEventListener(k,e=>{const n=e.target.nodeType===3?e.target.parentElement:e.target;if(!n.closest?.('input,textarea,select'))e.preventDefault()});
 return{activo:()=>!!p?.on}}
// los vecinos se corren a su sitio nuevo; si ya iban en camino, siguen desde donde están
export function corre(ns,cambia,menos){const vis=ns.map(n=>[n,n.getBoundingClientRect()]);cambia();for(const [n,a] of vis){n.getAnimations().forEach(x=>x.id==='corre'&&x.cancel());const b=n.getBoundingClientRect(),x=a.x-b.x,y=a.y-b.y;if(n===menos||calma||!x&&!y||b.bottom<-300||b.top>innerHeight+300)continue;n.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{id:'corre',duration:240,easing:'cubic-bezier(.23,1,.32,1)'})}}
