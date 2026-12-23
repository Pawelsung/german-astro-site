// Accept both conventional German transliteration (ue) and keyboards without accents (u).
function spellings(text) {
  const value = text.normalize('NFKC').trim().toLowerCase().replace(/ß/g, 'ss').replace(/\s+/g, ' ');
  return [
    value.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue'),
    value.normalize('NFD').replace(/\p{M}/gu, '')
  ];
}

export function searchMaps(topics, query) {
  if (!query.trim()) return topics;
  const needles = spellings(query);
  const matches = text => spellings(text).some((form, i) => form.includes(needles[i]));
  return topics.flatMap(topic => {
    const maps = topic.maps.flatMap(map => {
      const hits = map.words.filter(([, de, zh]) => matches(de) || matches(zh));
      if (!hits.length && ![topic.label, map.de, map.zh, ...map.groups].some(matches)) return [];
      return [{ ...map, hits }];
    });
    return maps.length ? [{ ...topic, maps }] : [];
  });
}
