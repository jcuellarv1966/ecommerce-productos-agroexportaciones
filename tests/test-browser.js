import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ headless: "new", args: ['--no-sandbox'] });
  const page = await browser.newPage();
  
  page.on('pageerror', err => {
    console.error('CRASH FATAL:', err.message);
  });
  
  page.on('console', msg => {
    if (msg.type() === 'error') console.error('CONSOLE ERROR:', msg.text());
  });

  console.log("Navegando a la app...");
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle0', timeout: 15000 }).catch(e => console.log('Timeout o error de red', e.message));
  
  await browser.close();
  console.log("Terminado.");
})();
