// The English cards saved from videos. Until LangLoop's list is connected (E2) there are only made-up
// samples, and only on the development server: a built site shows the empty state instead.
import { toSavedCards } from './savedCards.mjs';
import samples from '../data/english-samples.json';

const cards = import.meta.env.DEV ? toSavedCards(samples, 'en') : [];

export const readEnglishCards = () => cards;
