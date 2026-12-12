// Ajoute les autorisations dont l'appli a besoin (position, caméra, vibration, notifications) et l'icône.
const fs = require('fs'), path = require('path');
const mf = path.join(__dirname, 'android/app/src/main/AndroidManifest.xml');
let x = fs.readFileSync(mf, 'utf8');
const perms = ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'CAMERA', 'VIBRATE', 'POST_NOTIFICATIONS', 'WAKE_LOCK', 'RECORD_AUDIO', 'MODIFY_AUDIO_SETTINGS']
  .filter(p => !x.includes('android.permission.' + p)).map(p => `    <uses-permission android:name="android.permission.${p}" />`).join('\n');
x = x.replace('</manifest>', perms + '\n    <uses-feature android:name="android.hardware.location.gps" android:required="false" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
fs.writeFileSync(mf, x);
// Icône : celle de l'appli web dans toutes les densités
const src = path.join(__dirname, '..', 'icons', 'icon-512.png');
const res = path.join(__dirname, 'android/app/src/main/res');
if (fs.existsSync(src)) for (const d of fs.readdirSync(res).filter(d => d.startsWith('mipmap-') && !d.includes('anydpi'))) {
  for (const f of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) if (fs.existsSync(path.join(res, d, f))) fs.copyFileSync(src, path.join(res, d, f));
}
for (const d of fs.readdirSync(res).filter(d => d.includes('anydpi'))) fs.rmSync(path.join(res, d), { recursive: true, force: true });
console.log('Android prêt');
