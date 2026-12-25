// Un solo commit con todo. api(metodo, ruta, cuerpo) → json
const b64=async b=>{const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
export async function publicar({api,rama='main',data,base,sha,archivos={},forzar=false,avance=()=>{}}){
 const cab=(await api('GET',`git/ref/heads/${rama}`)).object.sha,arbol=(await api('GET',`git/commits/${cab}`)).tree.sha,ls=(await api('GET',`git/trees/${arbol}?recursive=1`)).tree;
 const act=ls.find(x=>x.path==='data.json')?.sha;if(!forzar&&sha&&act!==sha)throw Object.assign(new Error('conflicto'),{conflicto:true});
 const ids=d=>new Set(d.obras.flatMap(o=>[o.id,o.antes].filter(Boolean))),vivos=ids(data),quita=[...ids(base)].filter(i=>!vivos.has(i)),usa=Object.entries(archivos).filter(([r])=>vivos.has(r.slice(4).replace(/-[smlv]\.\w+$/,'')));
 const tree=ls.filter(x=>x.type==='blob'&&quita.some(i=>new RegExp(`^art/${i}-[smlv]\\.\\w+$`).test(x.path))).map(x=>({path:x.path,mode:'100644',type:'blob',sha:null}));
 let n=0;const cola=[...usa];avance(0,usa.length);await Promise.all([1,2,3].map(async()=>{for(let e;e=cola.shift();){const r=await api('POST','git/blobs',{content:await b64(e[1]),encoding:'base64'});tree.push({path:e[0],mode:'100644',type:'blob',sha:r.sha});avance(++n,usa.length)}}));
 const texto=JSON.stringify(data,null,1),bl=await api('POST','git/blobs',{content:texto,encoding:'utf-8'});tree.push({path:'data.json',mode:'100644',type:'blob',sha:bl.sha});
 const t=await api('POST','git/trees',{base_tree:arbol,tree}),c=await api('POST','git/commits',{message:'Galería actualizada',tree:t.sha,parents:[cab]});
 await api('PATCH',`git/refs/heads/${rama}`,{sha:c.sha,force:false});return{sha:bl.sha,commit:c.sha}}
