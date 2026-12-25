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
