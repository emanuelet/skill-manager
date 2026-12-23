import { z } from 'zod';
import { getAnalyticsSnapshot } from '../../core/analytics-snapshot.js';
import { withToolHandler } from './helpers.js';

const RECENT_SEARCHES = 10;

export const getAnalyticsSchema = z.object({
  stale_days: z.number().optional().describe('Threshold for stale detection (default: 30)'),
  unused_days: z.number().optional().describe('Threshold for unused detection (default: 30)'),
  offset: z.number().int().min(0).optional().describe('Number of skills to skip, most used first (default: 0)'),
  limit: z.number().int().min(1).max(100).optional().describe('Maximum skills to return (default: 20, max: 100)'),
});

export const getAnalyticsHandler = withToolHandler(async (args: z.infer<typeof getAnalyticsSchema>) => {
  const staleDays = args.stale_days ?? 30;
  const unusedDays = args.unused_days ?? 30;
  const offset = args.offset ?? 0;
  const limit = args.limit ?? 20;
  const { stats, unused, stale, searches, ...snapshot } = await getAnalyticsSnapshot(staleDays, unusedDays);
  // Counts only: listing every idle skill floods the caller's context. Page through `stats` for names.
  const neverUsed = stats.filter((s) => !s.lastUsed).length;
  const neverDeployed = stats.filter((s) => !s.lastDeployed).length;

  return {
    ...snapshot,
    stats: stats.slice(offset, offset + limit),
    total: stats.length,
    offset,
    limit,
    has_more: offset + limit < stats.length,
    unused: { neverUsed, notRecent: unused.length - neverUsed },
    stale: { neverDeployed, notRecent: stale.length - neverDeployed },
    searches: { ...searches, recent: searches.recent.slice(0, RECENT_SEARCHES) },
  };
});
