import { createClient } from '@supabase/supabase-js';
import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { writeFile, mkdir } from 'fs/promises';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '..', '.env') });

const API_KEY = process.env.RUNWARE_API_KEY;
if (!API_KEY) {
  console.error('Falta RUNWARE_API_KEY en .env');
  process.exit(1);
}

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);

const OUT_DIR = path.resolve(__dirname, 'client/public/team');

// 6 miembros reales del equipo (id, nombre, género sugerido para el prompt)
const MEMBERS = [
  { id: '99be5dec-6a24-4768-bca6-3b00800c847a', name: 'Maria Rojas Vargas', gender: 'woman' },
  { id: '1b903d99-9a9c-46d8-9f6a-62f4c5815592', name: 'Carlos Huaman Lopez', gender: 'man' },
  { id: 'f8d8d093-14e0-41b0-98a2-1ec4aed2ba3b', name: 'Ana Castillo Rios', gender: 'woman' },
  { id: '62720bfb-e81e-44c5-8ba6-15e9aa0e639c', name: 'Luis Fernandez Torres', gender: 'man' },
  { id: '7ea355b6-e8cc-4a6d-b95e-058fd3b9ffdc', name: 'Pedro Morales Silva', gender: 'man' },
  { id: '7504e2b7-49ba-403a-a92b-51e52b328570', name: 'Diana Quispe Huaraca', gender: 'woman' },
];

function buildPrompt(m) {
  const base = `Professional corporate headshot portrait of a ${m.gender} from Peru, confident and optimistic expression, warm genuine smile, friendly trustworthy attitude, looking at camera, clean neutral studio background, soft professional lighting, high-end business attire, sharp focus, photorealistic, 8k, highly detailed face, no watermark, no text`;
  return base;
}

async function generateOne(m, index) {
  const taskUUID = `team-${index}-${Date.now()}`;
  const payload = [
    {
      taskType: 'imageInference',
      taskUUID,
      model: 'runware:101@1',
      positivePrompt: buildPrompt(m),
      negativePrompt: 'blurry, distorted, extra fingers, deformed, watermark, text, logo, low quality, cartoon, illustration',
      width: 256,
      height: 256,
      steps: 20,
      CFGScale: 7.5,
      outputFormat: 'PNG',
      seed: 1000 + index,
    },
  ];

  const res = await fetch('https://api.runware.ai/v1', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const json = await res.json();
  if (!res.ok || json.errors) {
    throw new Error('Runware error: ' + JSON.stringify(json.errors || json).slice(0, 300));
  }
  const img = json.data?.find(d => d.taskUUID === taskUUID) || json.data?.[0];
  if (!img?.imageURL) throw new Error('Sin imageURL: ' + JSON.stringify(json).slice(0, 300));
  return img.imageURL;
}

async function download(url, dest) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('Descarga falló: ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  await writeFile(dest, buf);
}

(async () => {
  await mkdir(OUT_DIR, { recursive: true });
  for (let i = 0; i < MEMBERS.length; i++) {
    const m = MEMBERS[i];
    try {
      console.log(`Generando avatar para ${m.name}...`);
      const url = await generateOne(m, i);
      const dest = path.join(OUT_DIR, `team-${m.id}.png`);
      await download(url, dest);
      console.log(`  -> ${dest}`);
      const { error } = await sb.from('team_members').update({ avatar_url: `/team/team-${m.id}.png` }).eq('id', m.id);
      if (error) console.error('  DB update error:', error.message);
      else console.log('  -> DB actualizada');
    } catch (e) {
      console.error(`FALLO ${m.name}:`, e.message);
    }
  }
  console.log('Listo.');
})();
