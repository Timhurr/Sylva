// Android (Chrome) : bouton d'installation, textes propres au téléphone
const { chromium, devices } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(root, u); if (u.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8781);
const stub = `(function(){function mk(){var f=function(){return p};var p=new Proxy(f,{get:function(t,k){if(k==='getCenter')return function(){return{lat:50.1,lng:5.7}};if(k==='getBounds')return function(){return{getSouth:()=>50,getWest:()=>5,getNorth:()=>50.2,getEast:()=>5.8,contains:()=>true}};if(k==='getZoom')return function(){return 12};if(k==='then')return undefined;return p},apply:function(){return p}});return p}window.L=mk();})();`;
(async () => {
  let fails = 0; const ok = (n, c, d) => { console.log((c ? 'OK   ' : 'FAIL ') + n + (c ? '' : ' — ' + JSON.stringify(d || ''))); if (!c) fails++; };
  const b = await chromium.launch(); const errs = [];
  const ctx = await b.newContext({ ...devices['Pixel 7'], serviceWorkers: 'block', locale: 'fr-BE' });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errs.push(e.message));
  await pg.route(/^https?:\/\/(?!localhost)/, r => r.abort());
  await pg.route(/\/vendor\/(leaflet|maplibre)\/.*\.js/, r => r.fulfill({ contentType: 'text/javascript', body: stub }));
  await pg.goto('http://localhost:8781/index.html'); await pg.waitForTimeout(1200);
  ok('Classe android posée', await pg.evaluate(() => document.documentElement.classList.contains('android')));
  // Accueil du 1er lancement : aller à la dernière étape avant l'événement d'installation
  await pg.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = () => { window.__prompted = true; }; e.userChoice = Promise.resolve({ outcome: 'accepted' }); window.dispatchEvent(e); });
  for (let i = 0; i < 6; i++) { const n = await pg.$('#obNext'); if (!n || !(await n.isVisible())) break; if ((await n.textContent()).includes('Commencer')) break; await n.click(); await pg.waitForTimeout(150); }
  ok('Accueil : bouton Installer l\'appli', await pg.isVisible('#onboard [data-install]'));
  ok('Accueil : pas de consigne Safari', !(await pg.textContent('#onboard')).includes('Safari'));
  await pg.click('#onboard [data-install]'); await pg.waitForTimeout(200);
  ok('Le vrai bouton du navigateur est appelé', await pg.evaluate(() => window.__prompted === true));
  await pg.evaluate(() => { localStorage.setItem('sylva_onboard', '1'); localStorage.setItem('sylva_cgu', JSON.stringify({ v: '2026-11-20b' })); localStorage.setItem('sylva_lang', '"fr"'); });
  await pg.reload(); await pg.waitForTimeout(1200);
  ok('Réglages : rien à installer sans proposition du navigateur', await pg.evaluate(() => document.querySelector('#installRow').hidden));
  await pg.evaluate(() => { const e = new Event('beforeinstallprompt'); e.prompt = () => {}; window.dispatchEvent(e); });
  ok('Réglages : bouton installer quand Chrome le propose', await pg.evaluate(() => !document.querySelector('#installRow').hidden));
  const txt = await pg.evaluate(() => { const v = [...document.querySelectorAll('.only-android')].filter(x => getComputedStyle(x).display !== 'none').map(x => x.textContent).join(' '); const i = [...document.querySelectorAll('.only-ios')].filter(x => getComputedStyle(x).display !== 'none').length; return { v, i }; });
  ok('Infos d\'urgence : version Android affichée, pas iPhone', txt.v.includes("infos d'urgence du téléphone") && txt.i === 0, txt);
  ok('Aucune erreur JS', !errs.length, errs);
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})();
