const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

async function build() {
  const root = path.resolve(__dirname, '../..');
  const tailwindCli = path.join(root, 'node_modules/tailwindcss/lib/cli.js');
  execFileSync(
    process.execPath,
    [
      tailwindCli,
      '-c', path.join(root, 'site/tailwind.config.cjs'),
      '-i', path.join(root, 'site/tailwind.input.css'),
      '-o', path.join(root, 'site/public/styles/tailwind.css'),
      '--minify',
    ],
    { cwd: root, stdio: 'inherit' }
  );

  // Remove old project pages when a previously published project becomes a draft.
  fs.rmSync(path.resolve(__dirname, '../../_site'), { recursive: true, force: true });
  const Eleventy = (await import('@11ty/eleventy')).default;
  await new Eleventy('.', '_site', { configPath: path.resolve(__dirname, '../eleventy.config.cjs') }).write();
}

build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
