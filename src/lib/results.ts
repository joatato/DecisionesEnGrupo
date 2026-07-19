import type { Option, Vote } from "../types";

export interface OptionTally {
  option: Option;
  count: number;
  percentage: number;
}

export function tallyVotes(options: Option[], votes: Record<string, Vote>): OptionTally[] {
  const voteList = Object.values(votes ?? {});
  const total = voteList.length;

  return options.map((option) => {
    const count = voteList.filter((v) => v.optionId === option.id).length;
    const percentage = total === 0 ? 0 : Math.round((count / total) * 100);
    return { option, count, percentage };
  });
}

export function getWinningOption(tallies: OptionTally[]): OptionTally | null {
  if (tallies.length === 0) return null;
  const withVotes = tallies.filter((t) => t.count > 0);
  if (withVotes.length === 0) return null;

  const maxCount = Math.max(...withVotes.map((t) => t.count));
  const leaders = withVotes.filter((t) => t.count === maxCount);

  return leaders.length === 1 ? leaders[0] : null;
}

export function isTie(tallies: OptionTally[]): boolean {
  const withVotes = tallies.filter((t) => t.count > 0);
  if (withVotes.length < 2) return false;
  const maxCount = Math.max(...withVotes.map((t) => t.count));
  return withVotes.filter((t) => t.count === maxCount).length > 1;
}
