// Recorrido de lado: dos filas largas del mismo ancho, con una sola línea recta entre ellas en toda la categoría.
// Prueba los repartos y elige el que deja las dos filas más parejas sin desordenar lo que va primero.
function dosFilas(rs,H,g){const n=rs.length;let m=null;
 const prueba=e=>{let a=0,b=0,na=0,nb=0,des=0,ult=0;for(let i=0;i<n;i++){const arr=!(e>>i&1),x=arr?a:b;if(x<ult-.4)des+=ult-x;ult=Math.max(ult,x);if(arr){a+=rs[i];na++}else{b+=rs[i];nb++}}if(!na||!nb)return;
  const ga=g*(na-1),gb=g*(nb-1),w=(H+ga/a+gb/b)/(1/a+1/b),q=(w-ga)/a/H*2-1,c=q*q*6+des*.12;if(!m||c<m.c)m={c,q:Math.abs(q),w,e}};
 if(n<13)for(let e=0;e<1<<n;e+=2)prueba(e);else{let a=0,b=0;const f=[];rs.forEach((r,i)=>{if(a<=b){a+=r;f.push(0)}else{b+=r;f.push(1)}});const na=f.filter(x=>!x).length,ga=g*(na-1),gb=g*(n-na-1);m={q:0,w:(H+ga/a+gb/b)/(1/a+1/b),f}}
 if(!m||m.q>.3)return null;const f=m.f||rs.map((_,i)=>m.e>>i&1);return{w:m.w,filas:[0,1].map(k=>f.flatMap((x,i)=>x===k?[i]:[]))}}
export function bloques(rs,alto,pie,hueco,{ancho=1e4,solas=[],min=165}={}){const H1=alto-pie,H2=alto-2*pie-hueco,out=[],una=i=>out.push({w:Math.min(H1*rs[i],ancho*.74),filas:[[i]]});
 for(let i=0;i<rs.length;){if(solas[i]){una(i++);continue}let j=i;while(j<rs.length&&!solas[j])j++;const d=H2/2>=min&&j-i>1&&dosFilas(rs.slice(i,j),H2,hueco);
  if(d)out.push({w:d.w,filas:d.filas.map(f=>f.map(k=>k+i))});else for(let k=i;k<j;k++)una(k);i=j}
 return out}
// Reparte piezas en filas que llenan justo el ancho, según la forma de cada dibujo.
// Prueba todos los cortes posibles y se queda con el más parejo; el ritmo hace variar la altura.
const RITMO=[1.12,.8,.98];
export function filas(razones,ancho,meta,hueco,min=150,tope=5){
 const n=razones.length,mejor=Array.from({length:n+1},()=>[]);mejor[0][0]={c:0,de:null};
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){const b=mejor[i][k];if(!b)continue;let s=0;
  for(let j=i;j<n&&j<i+tope;j++){s+=razones[j];const q=j-i+1,h=(ancho-hueco*(q-1))/s;
   if(q>1&&razones.slice(i,j+1).some(r=>r*h<min))break;
   const m=meta*RITMO[k],e=h>m?(h/m-1)*1.35:(m/h-1),c=b.c+e*e*q+(q===1&&razones[i]<1.2&&n>1?.5:0),z=(k+1)%3,a=mejor[j+1][z];
   if(!a||c<a.c)mejor[j+1][z]={c,de:[i,k]}}}
 let fin=mejor[n].map((x,k)=>[x,k]).filter(x=>x[0]).sort((a,b)=>a[0].c-b[0].c)[0]?.[1];
 const out=[];for(let i=n,k=fin;i>0;){const [a,b]=mejor[i][k].de;out.unshift([a,i]);i=a;k=b}
 return out}
