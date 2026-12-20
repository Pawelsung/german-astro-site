// Shared by the mind map tools and tests: loads the browser lexicon and every map file, and validates the maps.
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SITE = path.join(ROOT, 'src/data/lexicon/site');
export const MAPS_DIR = path.join(ROOT, 'src/data/mindmaps');
export const MAP_LEVELS = ['A1', 'A2', 'B1'];
export const NO_MAP_TOPICS = ['general', 'grammar'];
export const LIMITS = { branches: [3, 6], branchWords: [2, 7], mapWords: [12, 40] };

const readJson = file => JSON.parse(readFileSync(path.join(SITE, file), 'utf8'));

// id → { id, article, word, level, topic, pos, push, meaning }
export function loadLexicon() {
  const details = Object.fromEntries(MAP_LEVELS.map(level => [level, readJson(`${level}.json`)]));
  return new Map(readJson('index.json').map(([id, article, word, level, topic, pos, push]) =>
    [id, { id, article, word, level, topic, pos, push: Boolean(push), meaning: details[level]?.[id]?.[1] || '' }]));
}

// [{ topic, maps }] — one entry per file in src/data/mindmaps.
export async function loadMapFiles() {
  const files = readdirSync(MAPS_DIR).filter(name => name.endsWith('.mjs') && name !== 'index.mjs').sort();
  return Promise.all(files.map(async name => ({
    topic: name.replace(/\.mjs$/, ''),
    maps: (await import(pathToFileURL(path.join(MAPS_DIR, name)).href)).default
  })));
}

const between = (n, [min, max]) => n >= min && n <= max;

export function validateMaps(mapFiles, lexicon) {
  const errors = [];
  const slugs = new Map();
  const usable = id => lexicon.has(id) && MAP_LEVELS.includes(lexicon.get(id).level);
  for (const { topic, maps } of mapFiles) {
    if (!Array.isArray(maps)) { errors.push(`${topic}: 預設匯出必須是陣列`); continue; }
    for (const map of maps) {
      const where = `${topic}/${map?.slug || '(沒有 slug)'}`;
      const fail = message => errors.push(`${where}: ${message}`);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(map.slug || '')) fail('slug 只能用小寫英數和連字號');
      if (slugs.has(map.slug)) fail(`slug 和 ${slugs.get(map.slug)} 重複`); else slugs.set(map.slug, where);
      if (!map.de?.trim() || !map.zh?.trim()) fail('缺 de 或 zh 標題');
      if (map.center && !usable(map.center)) fail(`center ${map.center} 不在 A1–B1 字庫`);
      const branches = Array.isArray(map.branches) ? map.branches : [];
      if (!between(branches.length, LIMITS.branches)) fail(`要有 ${LIMITS.branches.join('–')} 組，現在 ${branches.length} 組`);
      const seen = new Set(map.center ? [map.center] : []);
      let count = 0;
      for (const branch of branches) {
        const label = branch.de || '(沒有名稱)';
        if (!branch.de?.trim() || !branch.zh?.trim()) fail(`分組 ${label} 缺 de 或 zh`);
        const words = Array.isArray(branch.words) ? branch.words : [];
        if (!between(words.length, LIMITS.branchWords)) fail(`分組 ${label} 要有 ${LIMITS.branchWords.join('–')} 個字，現在 ${words.length} 個`);
        for (const id of [branch.hub, ...words].filter(Boolean)) {
          if (!usable(id)) fail(`${id} 不在 A1–B1 字庫`);
          if (seen.has(id)) fail(`${id} 在同一張圖出現兩次`);
          seen.add(id);
          count += 1;
        }
      }
      if (!between(count, LIMITS.mapWords)) fail(`整張圖要有 ${LIMITS.mapWords.join('–')} 個字，現在 ${count} 個`);
    }
  }
  return errors;
}

// Lexicon ids used anywhere in a map (center, hubs and words).
export const idsOfMap = map => [map.center, ...map.branches.flatMap(branch => [branch.hub, ...branch.words])].filter(Boolean);
