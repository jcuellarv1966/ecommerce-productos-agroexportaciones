import fs from 'fs';
import * as babel from '@babel/core';
const code = fs.readFileSync('src/pages/HomePage.jsx', 'utf-8');
try {
  babel.transformSync(code, { presets: ['@babel/preset-react'] });
  console.log("BABEL SUCCESS");
} catch (e) {
  console.error("BABEL ERROR:", e);
}
