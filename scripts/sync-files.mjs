import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const filesDir = path.join(root, 'files');
const manifestPath = path.join(root, 'files-manifest.json');

const SUPPORTED_EXTENSIONS = new Set([
  '.pdf', '.doc', '.docx', '.txt', '.md',
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'
]);

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function detectBadge(ext) {
  if (ext === '.pdf') return 'PDF';
  if (ext === '.doc' || ext === '.docx') return 'DOC';
  if (['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'].includes(ext)) return 'IMG';
  return 'TXT';
}

let existing = {};
if (fs.existsSync(manifestPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    for (const item of parsed) {
      existing[item.fileName] = item;
    }
  } catch {
    existing = {};
  }
}

const entries = fs.readdirSync(filesDir, { withFileTypes: true })
  .filter((entry) => entry.isFile())
  .filter((entry) => SUPPORTED_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((entry) => {
    const fullPath = path.join(filesDir, entry.name);
    const stat = fs.statSync(fullPath);
    const ext = path.extname(entry.name).toLowerCase();
    const prev = existing[entry.name] || {};
    return {
      fileName: entry.name,
      badge: detectBadge(ext),
      ext: ext.replace('.', ''),
      sizeBytes: stat.size,
      sizeLabel: formatBytes(stat.size),
      url: `files/${encodeURIComponent(entry.name)}`,
      description: prev.description || 'Cybersecurity practical document',
      pages: prev.pages || null,
    };
  });

fs.writeFileSync(manifestPath, JSON.stringify(entries, null, 2) + '\n', 'utf8');
console.log(`Synced ${entries.length} files into files-manifest.json`);
