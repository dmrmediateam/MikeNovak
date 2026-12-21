import { NextResponse } from "next/server";
import { idxConfigured } from "@/lib/idx/config";
import { getCommunityCounts } from "@/lib/idx/communityCounts";

/* Active-listing count per Lakewood Ranch community, for the homepage search
   dropdown. Each count rides the same 30-minute community cache the search
   page uses, and the whole map is cached again here so the dropdown costs one
   tiny request. */

export async function GET() {
  if (!idxConfigured()) return NextResponse.json({});
  const data = await getCommunityCounts().catch(() => ({}));
  return NextResponse.json(data, {
    headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" },
  });
}
