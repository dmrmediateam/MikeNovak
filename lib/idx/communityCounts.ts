import 'server-only';
import { unstable_cache } from 'next/cache';
import { searchListings } from '@/lib/idx/search';
import { allCommunities } from '@/lib/communityMls';

/** Active-listing count per Lakewood Ranch community (30-minute cache) */
export const getCommunityCounts = unstable_cache(
  async () => {
    const out: Record<string, number> = {};
    const list = [...allCommunities].sort((a, b) => Number(b.mike) - Number(a.mike));
    for (let i = 0; i < list.length; i += 4) {
      await Promise.all(
        list.slice(i, i + 4).map(async (c) => {
          const r = await searchListings({ subdivision: c.slug, status: "active", pageSize: 1 }).catch(() => null);
          if (r && !r.rateLimited) out[c.slug] = r.totalCount;
        }),
      );
    }
    return out;
  },
  ["idx-community-counts-v1"],
  { revalidate: 1800, tags: ["idx-search"] },
);

