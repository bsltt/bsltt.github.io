// borrador guardado en este teléfono: {data, archivos:{ruta:Blob}, sha}
const abrir=()=>new Promise((ok,mal)=>{const r=indexedDB.open('portafolio',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>ok(r.result);r.onerror=()=>mal(r.error)});
const op=async(modo,f)=>{const d=await abrir();try{return await new Promise((ok,mal)=>{const t=d.transaction('b',modo),r=f(t.objectStore('b'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>mal(t.error)})}finally{d.close()}};
export const leer=()=>op('readonly',s=>s.get('actual'));
export const guardar=b=>op('readwrite',s=>s.put(b,'actual'));
export const borrar=()=>op('readwrite',s=>s.delete('actual'));
