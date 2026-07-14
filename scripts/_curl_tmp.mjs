import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import { fileURLToPath } from 'url';
import path from 'path';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSync: false } });
const { data: rows } = await supabase.from('product_images').select('url').limit(30);
const samples = [...new Set(rows.map(r=>r.url))];
let ok=0, bad=0, badList=[];
for (const u of samples) {
  try {
    const res = await fetch(u, { method: 'GET', redirect: 'follow' });
    // only read headers
    if (res.ok && (res.headers.get('content-type')||'').startsWith('image/')) ok++;
    else { bad++; badList.push(`${res.status} ${res.headers.get('content-type')} ${u}`); }
  } catch (e) { bad++; badList.push(`ERR ${u} :: ${e.message}`); }
}
console.log("OK:", ok, "BAD:", bad);
console.log(badList.join("\n"));
