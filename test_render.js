import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: "new", args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('pageerror', err => {
    console.error('PAGE ERROR:', err.message);
  });
  
  page.on('console', msg => {
    if (msg.type() === 'error') console.log('CONSOLE ERROR:', msg.text());
  });

  console.log("Servidor levantando, por favor espera...");
  
  try {
    // Asumimos que vite dev server está corriendo en 5173 o corremos el build
    // Vamos a correr un servidor estático rápido para el dist
    await page.goto('http://localhost:4173', { waitUntil: 'networkidle0', timeout: 10000 });
  } catch (e) {
    console.log("No dev server running on 4173");
  }

  await browser.close();
})();
