import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const { data: rows } = await supabase.from('product_images').select('product_id, url, position, alt_text').order('product_id').order('position');
const byP = new Map();
for (const r of rows) { if(!byP.has(r.product_id)) byP.set(r.product_id,[]); byP.get(r.product_id).push(r); }
let bad=0, dupIn=0, notStorage=0;
for (const [pid, arr] of byP) {
  if (arr.length!==4) bad++;
  const urls=arr.map(a=>a.url);
  if (new Set(urls).size!==urls.length) dupIn++;
  if (!urls.every(u=>u.includes('/storage/v1/object/public/product-images/'))) notStorage++;
}
const hosts={}; for(const r of rows){ try{const h=new URL(r.url).host; hosts[h]=(hosts[h]||0)+1;}catch{} }
console.log("Productos:", byP.size, "| sin 4 imgs:", bad, "| con duplicado interno:", dupIn, "| fuera de Storage:", notStorage);
console.log("Hosts:", hosts);
// muestra de 6 urls
const sample=[...new Set(rows.map(r=>r.url))].slice(0,6);
let ok=0; for(const u of sample){ const c=new AbortController(); const t=setTimeout(()=>c.abort(),10000); try{const res=await fetch(u,{signal:c.signal}); if(res.ok&&(res.headers.get('content-type')||'').startsWith('image/'))ok++; else console.log("BAD",res.status,u.slice(0,70));}catch(e){console.log("ERR",e.name,u.slice(0,70));} finally{clearTimeout(t);} }
console.log("Muestra Storage 200:", ok+"/"+sample.length);
