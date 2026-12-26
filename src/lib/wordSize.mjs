// Size bucket for a headline word, from its longest unbroken part, so German compounds fit a phone-width card.
export function wordSize(text) {
  const longest = Math.max(0, ...String(text || '').split(/[\s/-]+/).map(part => part.length));
  return longest >= 15 ? 'xlong' : longest >= 10 ? 'long' : undefined;
}

// Saved phrases have short words but many of them, so their whole length counts too.
export function phraseSize(text) {
  const length = String(text || '').length;
  return length >= 28 ? 'xlong' : wordSize(text) || (length >= 16 ? 'long' : undefined);
}
