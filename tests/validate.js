import { readFile } from 'node:fs/promises';

const requiredFiles = ['index.html', 'src/app.js', 'src/styles.css', 'server.js'];
const requiredRoutes = ['/login', '/wallet', '/grup', '/bot', '/language', '/profil', '/setting', '/clours', '/announcements'];
const requiredFeatures = ['walletFor', 'top10', 'Gemini.ai', 'Music_bot', 'startgif', 'startsticker', 'startemoji'];

async function assertContains(file, needles) {
  const content = await readFile(file, 'utf8');
  const missing = needles.filter((needle) => !content.toLowerCase().includes(needle.toLowerCase()));
  if (missing.length) {
    throw new Error(`${file} is missing: ${missing.join(', ')}`);
  }
}

for (const file of requiredFiles) {
  await readFile(file, 'utf8');
}

await assertContains('src/app.js', requiredRoutes);
await assertContains('src/app.js', requiredFeatures);
await assertContains('src/styles.css', ['data-theme="light"', '--brand', '--accent']);

console.log('JDark.net static app validation passed.');
