// Shaders: gota que invierte y ola de color (portada), agua sobre los dibujos, pintura viva (cierre).
const VS='attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const RUIDO='float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n(p)*.6+n(p*2.03+7.1)*.28+n(p*4.1+3.7)*.12;}';
const rgb=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255);
// el sombreado se compila aparte y se espera sin trabar el scroll
async function lienzo(fs,op={}){const c=document.createElement('canvas');c.ariaHidden='true';const g=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power',...op});if(!g)return null;
 const pr=g.createProgram();for(const [t,s] of[[g.VERTEX_SHADER,VS],[g.FRAGMENT_SHADER,'precision highp float;varying vec2 u;'+fs]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);g.attachShader(pr,h)}
 g.linkProgram(pr);const ks=g.getExtension('KHR_parallel_shader_compile');do await new Promise(o=>setTimeout(o,40));while(ks&&!g.isContextLost()&&!g.getProgramParameter(pr,ks.COMPLETION_STATUS_KHR));if(!g.getProgramParameter(pr,g.LINK_STATUS))return null;g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(pr,0,'p');const a=g.getAttribLocation(pr,'p');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
 let cw=0,ch=0;new ResizeObserver(()=>{cw=c.clientWidth;ch=c.clientHeight}).observe(c);const L={},l=k=>L[k]??=g.getUniformLocation(pr,k);c.addEventListener('webglcontextlost',()=>c.remove());g.drawArrays(g.TRIANGLES,0,3);g.clear(g.COLOR_BUFFER_BIT);
 return{c,g,q:1,f:(k,...v)=>g['uniform'+v.length+'f'](l(k),...v),v:(k,n,a)=>g[`uniform${n}fv`](l(k),a),pinta:()=>g.drawArrays(g.TRIANGLES,0,3),
  mide(esc){if(!cw){cw=c.clientWidth;ch=c.clientHeight}esc*=this.q;const w=Math.max(1,Math.round(cw*esc)),h=Math.max(1,Math.round(ch*esc));if(c.width!==w||c.height!==h){c.width=w;c.height=h;g.viewport(0,0,w,h)}return[w,h]}}}
// mide a cuánto refresca la pantalla y baja la resolución del efecto si no llega (60, 120, 144 Hz)
let P=0;{const m=[];let u=0;const q=t=>{if(u)m.push(t-u);u=t;m.length<16?requestAnimationFrame(q):P=m.sort((a,b)=>a-b)[8]};requestAnimationFrame(q)}
const bucle=(nodo,L,f)=>{let v=0,id=0,u=0,s=0,n=0;const go=t=>{id=0;if(v&&!document.hidden){const d=t-u;u=t;if(P&&d<120){s+=d;if(++n===40){if(s/n>P*1.22&&L.q>.42)L.q*=.78;s=n=0}}f(t);id=requestAnimationFrame(go)}},ya=()=>{if(!id)id=requestAnimationFrame(go)};new IntersectionObserver(e=>{v=e.at(-1).isIntersecting;if(v)ya()}).observe(nodo);document.addEventListener('visibilitychange',ya)};
const paleta=cs=>{const b=['#f2b134','#e4572e','#3a86c8','#e88fb4','#5aa469'];return Array.from({length:5},(_,i)=>cs[i]||b[i]).flatMap(rgb)};

export async function gota(zona,nariz,cs){const N=9,L=await lienzo(RUIDO+`uniform vec2 R;uniform float T,O,E;uniform vec3 P[${N}];uniform vec2 Z;uniform vec3 C[5];
float su(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
void main(){float m=min(R.x,R.y);vec2 q=u*R/m;float d=9.;for(int i=0;i<${N};i++)d=su(d,distance(q,P[i].xy)-P[i].z,.13);
 d+=(n(q*5.+T*.35)-.5)*.035;float px=1.5/m,a=smoothstep(px,-px,d);vec3 c=vec3(a);
 if(O>0.){vec2 w=q-Z;float r=length(w)+(fb(q*2.6+O*.7)-.5)*.34,k=O*O*(3.-O)*.5*E-r;
  // cinco capas de pintura persiguiéndose; detrás vuelve el papel
  for(int i=0;i<5;i++){float b=k-float(i)*E*.085,z=smoothstep(-px,px,b+.0);c=mix(c,1.-C[i],z);}
  float f=smoothstep(-px,px,k-E*.46);c=mix(c,vec3(a),f);}
 gl_FragColor=vec4(c,max(max(c.r,c.g),c.b));}`);if(!L)return()=>{};
 L.c.className='gota';zona.append(L.c);L.v('C[0]',3,paleta(cs));const p=Array.from({length:N},()=>({x:.5,y:-.3})),P=new Float32Array(N*3);let mx=0,my=0,uso=-1e9,ola=0,gr=0,t0=0;
 const mv=e=>{const r=zona.getBoundingClientRect(),m=Math.min(r.width,r.height);mx=(e.clientX-r.left)/m;my=(r.height-(e.clientY-r.top))/m;uso=performance.now()};zona.addEventListener('pointermove',mv,{passive:true});zona.addEventListener('pointerdown',mv,{passive:true});zona.addEventListener('pointerleave',()=>uso-=2200);
 const e=Math.min(devicePixelRatio,innerWidth<720?1.5:1.25);
 bucle(zona,L,t=>{const dt=Math.min(3,(t-t0)/16.67);t0=t;const [w,h]=L.mide(e),m=Math.min(w,h),W=w/m,H=h/m,q=t/1000,libre=t-uso>2400;
  // sin dedo ni mouse, pasea sola
  const ox=libre?W*(.5+.4*Math.sin(q*.43)):mx,oy=libre?H*(.42+.33*Math.sin(q*.61+1.3)):my;gr+=((libre?.8:1)-gr)*.05*dt;
  p.forEach((o,i)=>{const a=i?p[i-1]:{x:ox,y:oy},k=1-Math.pow(1-(i?.34:libre?.035:.2),dt);o.x+=(a.x-o.x)*k;o.y+=(a.y-o.y)*k;P.set([o.x,o.y,(.1-.0088*i)*gr],i*3)});
  L.v('P[0]',3,P);L.f('R',w,h);L.f('T',q);const E=Math.hypot(W,H)*1.9;L.f('E',E);const O=ola?(t-ola)/2300:0;if(O>1)ola=0;L.f('O',O>1?0:Math.max(0,O));L.pinta()});
 return()=>{const r=nariz.getBoundingClientRect(),z=zona.getBoundingClientRect(),m=Math.min(z.width,z.height);L.f('Z',(r.left+r.width/2-z.left)/m,(z.bottom-r.top-r.height/2)/m);ola=performance.now()}}

export async function pintura(zona,cs){const L=await lienzo(RUIDO+`uniform vec2 R,M;uniform float T;uniform vec3 C[5];
void main(){vec2 q=(u-.5)*R/min(R.x,R.y)*1.5;q+=(M-q)*.22*exp(-3.*dot(q-M,q-M));float t=T*.07;
 vec2 a=vec2(fb(q+t),fb(q+vec2(5.2,1.3)-t)),b=vec2(fb(q+3.2*a+vec2(1.7,9.2)+t*1.4),fb(q+3.2*a+vec2(8.3,2.8)-t));float f=fb(q+2.6*b);
 vec3 c=mix(C[0],C[1],smoothstep(.36,.46,f));c=mix(c,C[2],smoothstep(.5,.56,b.x));c=mix(c,C[3],smoothstep(.57,.62,a.y+.12*b.y));c=mix(c,C[4],smoothstep(.6,.65,b.y));
 float l=abs(fract(f*7.)-.5);c+=smoothstep(.07,.0,l)*.07;c+=(h(gl_FragCoord.xy)-.5)*.035;gl_FragColor=vec4(c,1.);}`);if(!L)return;
 zona.prepend(L.c);L.v('C[0]',3,paleta(cs));let mx=0,my=0,x=0,y=0;zona.addEventListener('pointermove',e=>{const r=zona.getBoundingClientRect(),m=Math.min(r.width,r.height);mx=(e.clientX-r.left-r.width/2)/m*1.5;my=-(e.clientY-r.top-r.height/2)/m*1.5},{passive:true});
 const e=innerWidth<720?.75:.6;bucle(zona,L,t=>{const [w,h]=L.mide(e);x+=(mx-x)*.06;y+=(my-y)*.06;L.f('R',w,h);L.f('M',x,y);L.f('T',t/1000+40);L.pinta()})}

export async function agua(){const N=8,L=await lienzo(`uniform sampler2D I;uniform float A;uniform vec4 G[${N}];
void main(){vec2 o=vec2(0.);for(int i=0;i<${N};i++){vec4 g=G[i];if(g.w<=0.)continue;vec2 d=(u-g.xy)*vec2(A,1.);float r=length(d),k=g.z*.62-r;o+=normalize(d+1e-5)*sin(k*46.)*exp(-k*k*90.)*g.w*pow(1.-g.z,2.)/vec2(A,1.);}
 o*=.022;gl_FragColor=vec4(texture2D(I,u+o*1.35).r,texture2D(I,u+o).g,texture2D(I,u+o*.65).b,1.);}`);if(!L)return;
 const {g,c}=L;c.className='agua';g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.bindTexture(g.TEXTURE_2D,g.createTexture());for(const [k,v] of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,v);
 let m=null,on=0,n=0,ux=0,uy=0;const gs=Array.from({length:N},()=>[0,0,0,0]),nac=new Float64Array(N),G=new Float32Array(N*4);
 const paso=t=>{let v=0;gs.forEach((o,i)=>{const ed=(t-nac[i])/1100;o[2]=Math.max(0,ed);if(ed>=1)o[3]=0;if(o[3])v=1;G.set(o,i*4)});if(!v||!c.isConnected){c.remove();on=0;return}L.mide(Math.min(1.5,devicePixelRatio));L.f('A',c.width/c.height);L.v('G[0]',4,G);L.pinta();requestAnimationFrame(paso)};
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const q=e.target.closest?.('.marco');if(!q||q.querySelector('video'))return;const im=q.querySelector('img');if(!im?.classList.contains('ya'))return;const r=q.getBoundingClientRect(),d=Math.hypot(e.clientX-ux,e.clientY-uy);
  if(q!==m||!c.isConnected){if(q!==m)gs.forEach(o=>o[3]=0);m=q;try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,im)}catch{return}q.append(c)}else if(d<46)return;
  ux=e.clientX;uy=e.clientY;gs[n]=[(ux-r.left)/r.width,1-(uy-r.top)/r.height,0,1];nac[n]=performance.now();n=(n+1)%N;if(!on){on=1;requestAnimationFrame(paso)}},{passive:true})}
