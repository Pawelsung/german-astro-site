// Validates every mind map and reports, per topic, how many pushable A1–B1 words no map uses yet.
// Usage: node tools/mindmap/check-maps.mjs [--missing <topic>]
import { MAP_LEVELS, NO_MAP_TOPICS, idsOfMap, loadLexicon, loadMapFiles, validateMaps } from './lib.mjs';

const lexicon = loadLexicon();
const mapFiles = await loadMapFiles();
const errors = validateMaps(mapFiles, lexicon);
const used = new Set(mapFiles.flatMap(file => (Array.isArray(file.maps) ? file.maps : []).flatMap(idsOfMap)));
const pool = [...lexicon.values()].filter(e => MAP_LEVELS.includes(e.level) && e.push && !NO_MAP_TOPICS.includes(e.topic));

const missingTopic = process.argv.includes('--missing') ? process.argv[process.argv.indexOf('--missing') + 1] : null;
if (missingTopic) {
  for (const e of pool.filter(e => e.topic === missingTopic && !used.has(e.id))) console.log([e.id, e.level, e.pos, e.meaning].join('\t'));
} else {
  for (const file of mapFiles) {
    const maps = Array.isArray(file.maps) ? file.maps : [];
    const topicPool = pool.filter(e => e.topic === file.topic);
    const covered = topicPool.filter(e => used.has(e.id)).length;
    console.log(`${file.topic}: ${maps.length} 張圖，主題內可推送的字收了 ${covered}/${topicPool.length}`);
  }
  console.log(errors.length ? `\n${errors.length} 個錯誤：\n${errors.join('\n')}` : '\n檢查通過');
}
process.exit(errors.length ? 1 : 0);
