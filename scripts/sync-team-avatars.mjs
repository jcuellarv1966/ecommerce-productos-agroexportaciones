import { cp, mkdir, rm, readdir, stat } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(__dirname, '..', 'client', 'public', 'team');
const dest = path.resolve(__dirname, '..', 'admin', 'public', 'team');

async function exists(p) {
  try { await stat(p); return true; } catch { return false; }
}

async function main() {
  if (!(await exists(src))) {
    console.error(`Origen no encontrado: ${src}`);
    process.exit(1);
  }
  await mkdir(dest, { recursive: true });
  // Copy contents (avoids the symlink-follow issues of `cp -r dir dest` on some platforms)
  const files = await readdir(src);
  for (const f of files) {
    await cp(path.join(src, f), path.join(dest, f), { recursive: true });
  }
  console.log(`Sincronizados ${files.length} archivos de ${src} -> ${dest}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
