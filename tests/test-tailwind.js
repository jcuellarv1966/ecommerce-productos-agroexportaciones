import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import fs from 'fs';

const css = fs.readFileSync('src/index.css', 'utf8');

console.log("Starting postcss...");
postcss([tailwindcss])
  .process(css, { from: 'src/index.css', to: 'dist/out.css' })
  .then(result => {
    console.log("PostCSS finished successfully! Length:", result.css.length);
  })
  .catch(err => {
    console.error("PostCSS ERROR:", err);
  });
