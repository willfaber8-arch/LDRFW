import { DateTime, Duration } from "luxon";

export type CountdownBreakdown = {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  isPast: boolean;
};

export function getCountdownBreakdown(target: Date, now: Date = new Date()): CountdownBreakdown {
  const totalMs = target.getTime() - now.getTime();
  const isPast = totalMs <= 0;
  const dur = Duration.fromMillis(Math.abs(totalMs)).shiftTo("days", "hours", "minutes");

  return {
    totalMs,
    days: Math.floor(dur.days),
    hours: Math.floor(dur.hours),
    minutes: Math.floor(dur.minutes),
    isPast,
  };
}

export function daysBetween(a: Date, b: Date = new Date()): number {
  const start = DateTime.fromJSDate(a).startOf("day");
  const end = DateTime.fromJSDate(b).startOf("day");
  return Math.floor(end.diff(start, "days").days);
}

const COUNTDOWN_MILESTONES = [100, 60, 30, 14, 7, 3, 1, 0];

/** Returns the milestone number of days-remaining hit today, if any. */
export function countdownMilestoneHit(daysRemaining: number): number | null {
  return COUNTDOWN_MILESTONES.includes(daysRemaining) ? daysRemaining : null;
}

export function countdownMilestoneMessage(days: number): string {
  if (days === 0) return "Today's the day. 🎉";
  if (days === 1) return "One more sleep.";
  if (days === 3) return "Single digits and closing fast.";
  if (days === 7) return "One week out.";
  if (days === 14) return "Two weeks to go.";
  if (days === 30) return "A month left apart.";
  if (days === 60) return "Two months to go — you've got this.";
  if (days === 100) return "Triple digits, for the last time.";
  return `${days} days to go.`;
}

/** Milestones for the running "days apart / together" counter. */
export function togetherMilestoneHit(days: number): number | null {
  if (days <= 0) return null;
  if (days % 100 === 0) return days;
  if ([365, 730, 1095, 1460, 1825].includes(days)) return days;
  return null;
}

export function togetherMilestoneMessage(days: number): string {
  if (days === 365) return "One year together. 🥂";
  if (days === 730) return "Two years together.";
  if (days % 365 === 0) return `${Math.round(days / 365)} years together.`;
  return `${days} days together. Still counting.`;
}
