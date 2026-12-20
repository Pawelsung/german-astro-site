// Lists the A1–B1 lexicon entries of one topic, for whoever groups them into mind maps.
// Usage: node tools/mindmap/list-topic.mjs <topic>   →  id, level, pos, push, article + word, meaning (tab separated)
import { MAP_LEVELS, loadLexicon } from './lib.mjs';

const topic = process.argv[2];
if (!topic) { console.error('用法：node tools/mindmap/list-topic.mjs <topic>'); process.exit(1); }
for (const e of loadLexicon().values()) {
  if (e.topic !== topic || !MAP_LEVELS.includes(e.level)) continue;
  console.log([e.id, e.level, e.pos, e.push ? 'push' : '-', `${e.article} ${e.word}`.trim(), e.meaning].join('\t'));
}
