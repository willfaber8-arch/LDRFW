import { DateTime } from "luxon";

export type DuelQuestion = {
  text: string;
  options: string[];
  /** Present for trivia questions only — index into options that's objectively correct. */
  correctIndex?: number;
};

const TRIVIA_QUESTIONS: DuelQuestion[] = [
  { text: "Which planet is known as the Red Planet?", options: ["Venus", "Mars", "Jupiter", "Saturn"], correctIndex: 1 },
  { text: "What's the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctIndex: 3 },
  { text: "How many strings does a standard guitar have?", options: ["4", "5", "6", "7"], correctIndex: 2 },
  { text: "What's the capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Perth"], correctIndex: 2 },
  { text: "Which gas do plants primarily absorb from the air?", options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], correctIndex: 2 },
  { text: "How many hearts does an octopus have?", options: ["1", "2", "3", "4"], correctIndex: 2 },
  { text: "What's the smallest country in the world?", options: ["Monaco", "San Marino", "Vatican City", "Liechtenstein"], correctIndex: 2 },
  { text: "Which element has the chemical symbol 'Au'?", options: ["Silver", "Aluminum", "Gold", "Argon"], correctIndex: 2 },
  { text: "How many time zones does mainland USA span?", options: ["3", "4", "5", "6"], correctIndex: 1 },
  { text: "What's the longest river in the world?", options: ["Amazon", "Nile", "Yangtze", "Mississippi"], correctIndex: 1 },
  { text: "Which country invented tea as a widespread drink first?", options: ["India", "China", "Japan", "England"], correctIndex: 1 },
  { text: "What's the tallest mountain in the world?", options: ["K2", "Kangchenjunga", "Everest", "Denali"], correctIndex: 2 },
  { text: "How many bones are in the adult human body?", options: ["186", "206", "226", "246"], correctIndex: 1 },
  { text: "What's the fastest land animal?", options: ["Lion", "Cheetah", "Gazelle", "Horse"], correctIndex: 1 },
  { text: "Which language has the most native speakers worldwide?", options: ["English", "Spanish", "Mandarin", "Hindi"], correctIndex: 2 },
];

const MATCH_QUESTIONS: DuelQuestion[] = [
  { text: "Beach vacation or mountain cabin?", options: ["Beach", "Mountains", "Either, just get me there", "Neither — stay home"] },
  { text: "Best way to spend a rainy day together?", options: ["Movie marathon", "Cooking something new", "Board games", "Napping"] },
  { text: "Coffee or tea?", options: ["Coffee", "Tea", "Both", "Neither"] },
  { text: "Which do you crave more right now?", options: ["A phone call", "A handwritten letter", "A surprise visit", "A care package"] },
  { text: "Dream first meal back together?", options: ["Home-cooked", "Fancy restaurant", "Comfort food takeout", "Doesn't matter, just together"] },
  { text: "Morning person or night owl?", options: ["Morning person", "Night owl", "Depends on the day", "Whatever you are"] },
  { text: "Best long-distance love language right now?", options: ["Texting all day", "Scheduled calls", "Surprise gifts/mail", "Voice notes"] },
  { text: "Pick our reunion soundtrack vibe:", options: ["Upbeat and loud", "Slow and sappy", "Whatever's on the radio", "Total silence, just talking"] },
  { text: "Which pet would suit us best?", options: ["Dog", "Cat", "Something low-maintenance", "No pets yet"] },
  { text: "Ideal way to celebrate our reunion day?", options: ["Big plans", "Do absolutely nothing together", "Small dinner", "Whatever you want"] },
  { text: "Which app do we rely on most to stay close?", options: ["Texting", "Video calls", "This app", "Social media"] },
  { text: "Pick a random splurge for us:", options: ["Trip somewhere new", "Nice dinner out", "A gift for each other", "Save it instead"] },
  { text: "Who's the better cook?", options: ["Me", "You", "About equal", "Neither of us, honestly"] },
  { text: "Best background noise while missing each other?", options: ["Music", "A show on in the background", "Total quiet", "A podcast"] },
  { text: "What do you think I'd pick for 'comfort food'?", options: ["Something sweet", "Something salty", "Something spicy", "Whatever's easiest"] },
];

/** Mulberry32 — small seeded PRNG so "random" picks are reproducible from a date. */
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(s: string): number {
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash * 31 + s.charCodeAt(i)) >>> 0;
  }
  return hash;
}

function pickN<T>(pool: T[], n: number, rand: () => number): T[] {
  const indices = pool.map((_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, n).map((i) => pool[i]);
}

export function getDuelDateKey(reference: DateTime = DateTime.utc()): string {
  return reference.toFormat("yyyy-LL-dd");
}

/** 3 trivia + 2 match questions, deterministically picked from the date. */
export function getDuelForDate(dateKey: string): DuelQuestion[] {
  const rand = mulberry32(hashString(dateKey));
  const trivia = pickN(TRIVIA_QUESTIONS, 3, rand);
  const match = pickN(MATCH_QUESTIONS, 2, rand);
  // Interleave deterministically too, based on the same seed continuation.
  return [...trivia, ...match].sort(() => rand() - 0.5);
}

export function getTodaysDuel(): { dateKey: string; questions: DuelQuestion[] } {
  const dateKey = getDuelDateKey();
  return { dateKey, questions: getDuelForDate(dateKey) };
}
