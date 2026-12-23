// Build-time only: turns the map files in src/data/mindmaps into what the pages render.
import index from '../data/lexicon/site/index.json';
import A1 from '../data/lexicon/site/A1.json';
import A2 from '../data/lexicon/site/A2.json';
import B1 from '../data/lexicon/site/B1.json';

// Display order and names of the topics that have maps.
export const TOPIC_LABELS: Record<string, string> = {
  food: '飲食', home: '居家', daily: '日常作息', shop: '購物', travel: '交通旅行', city: '城市地點',
  people: '家庭人際', health: '身體健康', school: '學校學習', work: '工作職場', leisure: '休閒娛樂',
  media: '媒體科技', nature: '天氣自然', time: '時間數量', feel: '情緒感受', society: '社會文化'
};

const details = { A1, A2, B1 } as unknown as Record<string, Record<string, any[]>>;
const rows = new Map((index as any[]).map(row => [row[0] as string, row]));
const files = import.meta.glob('../data/mindmaps/*.mjs', { eager: true }) as Record<string, { default: any[] }>;

function entry(id: string) {
  const row = rows.get(id);
  if (!row || !details[row[3]]) throw new Error(`mind map: ${id} is not an A1–B1 lexicon entry`);
  const [plural, meaning, exampleDe, exampleZh, forms] = details[row[3]][id];
  return { id, article: row[1], word: row[2], level: row[3], plural, meaning, exampleDe, exampleZh, forms: forms || null, review: Boolean(row[6]) };
}

const byTopic = Object.fromEntries(Object.entries(files).map(([path, file]) => [path.replace(/^.*\/|\.mjs$/g, ''), file.default]));
const idsOf = (map: any) => [map.center, ...map.branches.flatMap((b: any) => [b.hub, ...b.words])].filter(Boolean) as string[];

// [{ topic, label, maps: [{ slug, de, zh, count, ids }] }] in display order, for the list page.
// `ids` holds only the words the review can schedule; `count` is every word on the map.
export const TOPICS = Object.keys(TOPIC_LABELS).filter(topic => byTopic[topic]?.length).map(topic => ({
  topic,
  label: TOPIC_LABELS[topic],
  maps: byTopic[topic].map(map => {
    const entries = idsOf(map).map(entry);
    return {
      slug: map.slug as string, de: map.de as string, zh: map.zh as string,
      count: entries.length, ids: entries.filter(e => e.review).map(e => e.id),
      groups: map.branches.flatMap((branch: any) => [branch.de, branch.zh]),
      words: entries.map(e => [e.id, [e.article, e.word].filter(Boolean).join(' '), e.meaning])
    };
  })
}));

// One page per map, with every word resolved and links to its neighbours in the same topic.
export const MAP_PAGES = TOPICS.flatMap(({ topic, label, maps }) => byTopic[topic].map((map, i) => ({
  slug: map.slug as string,
  map: {
    slug: map.slug, de: map.de, zh: map.zh, topicLabel: label,
    center: map.center ? entry(map.center) : null,
    branches: map.branches.map((b: any) => ({ de: b.de, zh: b.zh, hub: b.hub ? entry(b.hub) : null, words: b.words.map(entry) })),
    prev: maps[i - 1] ? { slug: maps[i - 1].slug, de: maps[i - 1].de } : null,
    next: maps[i + 1] ? { slug: maps[i + 1].slug, de: maps[i + 1].de } : null
  }
})));
