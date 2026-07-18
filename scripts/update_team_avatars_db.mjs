import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '..', '.env') });

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const IDS = [
  '99be5dec-6a24-4768-bca6-3b00800c847a',
  '1b903d99-9a9c-46d8-9f6a-62f4c5815592',
  'f8d8d093-14e0-41b0-98a2-1ec4aed2ba3b',
  '62720bfb-e81e-44c5-8ba6-15e9aa0e639c',
  '7ea355b6-e8cc-4a6d-b95e-058fd3b9ffdc',
  '7504e2b7-49ba-403a-a92b-51e52b328570',
];

(async () => {
  for (const id of IDS) {
    const { error } = await sb.from('team_members').update({ avatar_url: `/team/team-${id}.jpg` }).eq('id', id);
    if (error) console.error(`FAIL ${id}:`, error.message);
    else console.log(`OK ${id} -> /team/team-${id}.jpg`);
  }
})();
