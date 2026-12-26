// What both English pages say instead of cards: signed out, not invited, LangLoop unreachable, nothing saved.
// Nothing links here for anyone who is not invited (siteLanguage.mjs), so the first two are for a typed address,
// or for the learner on a new device. `action` is what the button does (useCardsNotice.js).
const INVITED_ONLY = '英文區只開放給受邀的 Google 帳號';
const GERMAN_IS_OPEN = '德文的課程和複習都可以照常使用。';

// How to save the first card. TODO: once the Chrome extension can save, drop 「之後」 and put it first.
export const HOW_TO_SAVE = {
  steps: ['打開 LangLoop，播放一份英文材料。', '點句子裡不會的單字，看它的解釋。', '按「存到生字本」，再回到這裡就看得到。'],
  note: '之後用 Chrome 擴充在 YouTube、Netflix 存的英文，也會出現在這裡。'
};

export function cardsNotice({ status, cards, email }) {
  if (status === 'signed-out') {
    return { title: '這是受邀功能', body: `${INVITED_ONLY}，登入後就能複習你在 LangLoop 存的英文。${GERMAN_IS_OPEN}`, action: 'sign-in' };
  }
  if (status === 'denied') {
    return { title: '這個帳號沒有受邀', body: `${email ? `目前登入的是 ${email}。` : ''}${INVITED_ONLY}。${GERMAN_IS_OPEN}`, action: 'switch' };
  }
  if (status === 'error') {
    return { title: '暫時連不上', body: '讀不到 LangLoop 的收藏，可能是網路不穩，或它暫時沒有回應。你的收藏和複習紀錄都沒有受影響。', action: 'retry' };
  }
  if (status === 'ok' && !cards.length) {
    return { title: '還沒有英文收藏', body: '在 LangLoop 存下來的英文單字，會變成這裡的複習卡片。', action: 'open', ...HOW_TO_SAVE };
  }
  return null;
}
