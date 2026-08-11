import { DateTime } from "luxon";

// A shared question for the two of you, one per calendar day. Mixes lighter
// daily-life prompts with deeper "get to know you again" ones. Picked
// deterministically from the date so both of you always see the same
// question without needing a database row for the prompt itself.
const PROMPTS: string[] = [
  "What made you smile today, even a little?",
  "What's something you're looking forward to when we're together again?",
  "If we could teleport for one date night tonight, where would we go?",
  "What's a small thing I do that you don't think I know you love?",
  "What's the best thing you ate this week?",
  "What song has been stuck in your head, or reminded you of me?",
  "What's one thing from your childhood you want me to understand better about you?",
  "What's a fear you don't talk about much?",
  "What's something you're proud of yourself for this week?",
  "If we had a completely free weekend together, what would we do?",
  "What's a habit of mine that's grown on you?",
  "What do you miss most about being in the same room as me?",
  "What's a place you've never been that you want us to go together?",
  "What's something that stressed you out today?",
  "What's a memory of us you keep coming back to?",
  "What's one way I could support you better right now?",
  "What's something you learned about yourself since we've been apart?",
  "What's your favorite way to spend a lazy Sunday?",
  "If you could give past-you one piece of advice, what would it be?",
  "What's something small you want to tell me but keep forgetting to?",
  "What's a goal you're working toward right now?",
  "What's the most 'us' thing that happened this week, even from a distance?",
  "What's a tradition you'd want us to start once we're in the same place?",
  "What's something about your day-to-day that I might not fully picture?",
  "What's a compliment you don't hear enough?",
  "What's something that made you laugh out loud recently?",
  "If we adopted a pet together, what would it be and what would we name it?",
  "What's a book, show, or song you think I'd love right now?",
  "What does 'home' mean to you these days?",
  "What's something you're nervous about that you haven't said out loud?",
  "What's your love language lately — words, time, touch, gifts, acts of service?",
  "What's one thing about long distance that's been harder than you expected?",
  "What's one thing about long distance that's been easier than you expected?",
  "What's a dream you have for us five years from now?",
  "What's something I said or did recently that stuck with you?",
  "What's your ideal way for us to reconnect the moment we're back together?",
  "What's a question you wish I'd ask you more often?",
  "What's something you're grateful for about this relationship right now?",
  "If today had a theme song, what would it be?",
  "What's one thing you want to make sure we do together before this year ends?",
];

export function getPromptDateKey(reference: DateTime = DateTime.utc()): string {
  return reference.toFormat("yyyy-LL-dd");
}

export function getPromptForDate(dateKey: string): string {
  // Simple deterministic hash of the date string into the prompt bank so
  // the same date always maps to the same prompt.
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return PROMPTS[hash % PROMPTS.length];
}

export function getTodaysPrompt(): { dateKey: string; prompt: string } {
  const dateKey = getPromptDateKey();
  return { dateKey, prompt: getPromptForDate(dateKey) };
}

/**
 * Given the dates (desc, "yyyy-LL-dd") where BOTH of you answered the daily
 * prompt, returns the current streak length. The streak is still considered
 * "alive" if the most recent qualifying day was yesterday (today just
 * hasn't been completed by both of you yet).
 */
export function computeStreak(qualifyingDatesDesc: string[], todayKey: string): number {
  if (qualifyingDatesDesc.length === 0) return 0;

  const today = DateTime.fromFormat(todayKey, "yyyy-LL-dd");
  const mostRecent = DateTime.fromFormat(qualifyingDatesDesc[0], "yyyy-LL-dd");

  let expected: DateTime;
  if (mostRecent.hasSame(today, "day")) {
    expected = today;
  } else if (mostRecent.hasSame(today.minus({ days: 1 }), "day")) {
    expected = today.minus({ days: 1 });
  } else {
    return 0;
  }

  let streak = 0;
  for (const dateStr of qualifyingDatesDesc) {
    const d = DateTime.fromFormat(dateStr, "yyyy-LL-dd");
    if (d.hasSame(expected, "day")) {
      streak++;
      expected = expected.minus({ days: 1 });
    } else {
      break;
    }
  }
  return streak;
}
