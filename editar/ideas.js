/* lo que el editor nota solo. Todo se calcula en este teléfono; nada sale de aquí */
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
export const carga=async u=>{const i=new Image;i.src=u;await i.decode();return i};
const luz=(p,i)=>p[i]*.3+p[i+1]*.59+p[i+2]*.11;
// cuánto detalle hay en cada punto
function detalle(p,w,h){const d=new Float32Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=(y*w+x)*4;d[y*w+x]=Math.abs(luz(p,i+4)-luz(p,i-4))+Math.abs(luz(p,i+w*4)-luz(p,i-w*4))}return d}
// huella para reconocer repetidos, si es a lápiz o a color, y dónde está lo importante
export function mira(im){const x=lienzo(9,8);x.imageSmoothingQuality='high';x.fillStyle='#fff';x.fillRect(0,0,9,8);x.drawImage(im,0,0,9,8);let p=x.getImageData(0,0,9,8).data;const h=[];for(let y=0;y<8;y++)for(let i=0;i<8;i++)h.push(luz(p,(y*9+i)*4)>luz(p,(y*9+i+1)*4)+1?1:0);
 const N=48,z=lienzo(N,N);z.fillStyle='#fff';z.fillRect(0,0,N,N);z.drawImage(im,0,0,N,N);p=z.getImageData(0,0,N,N).data;let color=0;for(let i=0;i<p.length;i+=4){const M=Math.max(p[i],p[i+1],p[i+2]),m=Math.min(p[i],p[i+1],p[i+2]);if(M-m>34)color++}
 const d=detalle(p,N,N);let s=0,cx=0,cy=0;for(let y=0;y<N;y++)for(let i=0;i<N;i++){const k=(y*N+i)*4,sat=Math.max(p[k],p[k+1],p[k+2])-Math.min(p[k],p[k+1],p[k+2]),borde=Math.min(1,.35+Math.min(i,N-1-i,y,N-1-y)/10),v=(d[y*N+i]*(1+sat/200)*borde)**1.5;s+=v;cx+=v*i;cy+=v*y}
 const pc=v=>Math.round(Math.max(12,Math.min(88,v/s/(N-1)*100||50)))+'%';return{h,gris:color/(N*N)<.06,foco:`${pc(cx)} ${pc(cy)}`}}
export const repetido=(a,b)=>{let n=0;for(let i=0;i<64;i++)n+=a.h[i]^b.h[i];return n<=4&&a.gris===b.gris};
// un nombre de archivo que parezca título: "luna_llena.png" sí, "IMG_2031.png" no
export function nombre(f){let t=f.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();return/\d{3}|^\d|^(img|dsc|pxl|vid|mov|screen|captura|foto|photo|image|imagen|untitled|sin t|whatsapp|procreate|dibujo|sketch|boceto|download|descarga)|\b(final|copia|copy|nuevo|new|v\d|\w*\d\w*)\b|^[0-9a-f ]{8,}$/i.test(t)||t.length<3||t.length>40?'':t[0].toUpperCase()+t.slice(1)}
// de más parecido a más distinto: colores vecinos que contrastan y formas alternadas
const rgb=c=>[1,3,5].map(i=>parseInt((c||'#888888').slice(i,i+2),16)),tono=c=>{const [r,g,b]=rgb(c),M=Math.max(r,g,b),d=M-Math.min(r,g,b);if(d<26)return 7+M/255;return((M===r?(g-b)/d+6:M===g?(b-r)/d+2:(r-g)/d+4)%6)};
export const ordenes={nuevo:os=>os.slice().sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')),color:os=>os.slice().sort((a,b)=>tono(a.v||a.c)-tono(b.v||b.c)),
 mezcla(os){const r=os.slice(),s=r.splice(0,1);while(r.length){const u=s[s.length-1],a=rgb(u.c),v=o=>{const b=rgb(o.c);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])+60*Math.abs(Math.log(u.w/u.h)-Math.log(o.w/o.h))-r.indexOf(o)*6};s.push(r.splice(r.indexOf(r.reduce((x,y)=>v(y)>v(x)?y:x)),1)[0])}return s}};
/* el mejor sitio para un texto sobre la portada: donde menos dibujo tapa y mejor se lee, mirando todas las pinturas.
   caja: portada, capas: donde se pintan, t: el texto, otros: los demás textos, x/y: hasta dónde puede ir. Todo en px de la página */
export function mejorSitio({ims,capas,t,otros,x:[x0,x1],y:[y0,y1],blanco,orilla,caja}){const G=8,w=Math.ceil(capas.width/G),h=Math.ceil(capas.height/G),E=new Float32Array(w*h);
 for(const [im,f] of ims){const c=lienzo(w,h),e=Math.max(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*e,b=im.naturalHeight*e,[fx,fy]=f.split(' ').map(v=>parseFloat(v)/100);c.drawImage(im,(w-a)*fx,(h-b)*fy,a,b);const p=c.getImageData(0,0,w,h).data,d=detalle(p,w,h);for(let i=0;i<d.length;i++)E[i]+=(Math.min(120,d[i])+(blanco?Math.max(0,luz(p,i*4)-150)*.9:0))/ims.length}
 const S=new Float64Array((w+1)*(h+1));for(let y=0;y<h;y++)for(let x=0;x<w;x++)S[(y+1)*(w+1)+x+1]=E[y*w+x]+S[y*(w+1)+x+1]+S[(y+1)*(w+1)+x]-S[y*(w+1)+x];
 const costo=(dx,dy)=>{const l=t.left+dx,a=t.top+dy,r=l+t.width,b=a+t.height,c=(v,m)=>Math.max(0,Math.min(m,Math.round(v))),X=c((l-capas.left)/G,w),Z=c((r-capas.left)/G,w),Y=c((a-capas.top)/G,h),Q=c((b-capas.top)/G,h),n=t.width*t.height/G/G;let v=(S[Q*(w+1)+Z]-S[Y*(w+1)+Z]-S[Q*(w+1)+X]+S[Y*(w+1)+X])/n;
  for(const o of otros){const u=Math.max(0,Math.min(r,o.right+10)-Math.max(l,o.left-10))*Math.max(0,Math.min(b,o.bottom+10)-Math.max(a,o.top-10));v+=u/(t.width*t.height)*400}
  // pegado a la orilla o al centro se ve a propósito; suelto en medio, no
  const al=Math.min(Math.abs(l-caja.left-orilla),Math.abs(caja.right-orilla-r),Math.abs((l+r-caja.left-caja.right)/2));return v+Math.min(8,al*.12)};
 const eje=(a,b,n,mas)=>[...Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)),...mas.filter(v=>v>=a&&v<=b)],xs=eje(x0,x1,17,[caja.left+orilla-t.left,caja.right-orilla-t.right,(caja.left+caja.right-t.left-t.right)/2]),ys=eje(y0,y1,17,[]);let m=[Infinity,0,0];for(const b of ys)for(const a of xs){const v=costo(a,b);if(v<m[0])m=[v,a,b]}
 return{dx:m[1],dy:m[2],antes:costo(0,0),ahora:m[0]}}
