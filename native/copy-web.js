// Copie les fichiers de l'appli web (racine du dépôt) dans native/www, sans les outils ni les documents internes.
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.join(__dirname, 'www');
const SKIP = new Set(['native', 'tools', 'supabase', 'node_modules', '.git', '.github', 'docs', 'CLAUDE.md', 'README.md', 'CNAME', 'undefined', 'moderation.html', 'moderation.js']);
fs.rmSync(out, { recursive: true, force: true });
function copy(src, dst) {
  for (const n of fs.readdirSync(src)) {
    if (src === root && (SKIP.has(n) || n.startsWith('.'))) continue;
    const s = path.join(src, n), d = path.join(dst, n);
    if (fs.statSync(s).isDirectory()) { fs.mkdirSync(d, { recursive: true }); copy(s, d); } else fs.copyFileSync(s, d);
  }
}
fs.mkdirSync(out, { recursive: true }); copy(root, out);
// Les pages légales sont lues depuis docs/ par certains liens : on garde seulement celles-là
fs.mkdirSync(path.join(out, 'docs'), { recursive: true });
for (const f of ['conditions.html', 'confidentialite.html', 'mentions.html']) if (fs.existsSync(path.join(root, 'docs', f))) fs.copyFileSync(path.join(root, 'docs', f), path.join(out, 'docs', f));
console.log('www prêt');
