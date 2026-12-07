#!/usr/bin/env node
// Fails if a build folder is the CRXJS dev-server loader ("Vite Dev Mode" page) instead of a
// self-contained extension. Such a folder only works while `vite` runs on localhost:5173.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const directory = process.argv[2] ?? 'dist';
if (!existsSync(join(directory, 'manifest.json'))) {
  console.error(`${directory}/manifest.json is missing. Run the build first.`);
  process.exit(1);
}
const offenders = [];
const walk = (path) => {
  for (const entry of readdirSync(path)) {
    const full = join(path, entry);
    if (statSync(full).isDirectory()) walk(full);
    else if (/\.(js|html)$/.test(entry)) {
      const text = readFileSync(full, 'utf8');
      if (/Vite Dev Mode|localhost:5173|127\.0\.0\.1:5173|\/@vite\/client|@crx\/client/.test(text))
        offenders.push(full);
    }
  }
};
walk(directory);
if (offenders.length) {
  console.error(
    `${directory} is a dev-server build and will show "Vite Dev Mode" in Chrome:\n- ${offenders.join('\n- ')}`,
  );
  process.exit(1);
}
console.log(
  `${directory} is a self-contained extension. Load it with chrome://extensions > Load unpacked.`,
);
