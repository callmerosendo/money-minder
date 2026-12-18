import type { Transaction } from "@app/models/API_RESPONSES.model";

export const latestTransactions = (
  entries: Transaction[],
  exits: Transaction[],
  max: number,
): Transaction[] =>
  [...entries, ...exits].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, max);

/** Cap kept per list so a long-running session never grows unbounded. */
export const MAX_TRANSACTIONS = 30;
