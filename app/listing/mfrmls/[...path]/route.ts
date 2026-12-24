import { NextResponse, type NextRequest } from "next/server";
import { idxConfigured } from "@/lib/idx/config";
import { primaryIdxId } from "@/lib/idx/locations";

/**
 * Old-site listing URLs -> the new listing page.
 *
 *   /listing/mfrmls/A4682757/LAKEWOOD-RANCH/8493-PAVIA-WAY/
 *   /listing/mfrmls/A4654730/Sold/BRADENTON/6714-ALSTEAD-CIRCLE/
 *
 * The first segment after "mfrmls" is the MLS number, which the new address
 * /listing/<idxId>-<listingId> is keyed on. The feed id comes from the IDX
 * account at request time, so this cannot be a static redirect in
 * next.config. That page then decides what to show: the listing, IDX's own
 * page for another broker's sold listing, or a 404 when nobody has it.
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const mlsNumber = path[0] ?? "";
  const fallback = new URL("/listings", request.url);

  if (!/^[A-Za-z]{0,3}\d{6,12}$/.test(mlsNumber)) return NextResponse.redirect(fallback, 308);
  // Without the feed there is no listing page to send anyone to. Temporary,
  // so browsers and crawlers ask again once IDX is connected.
  if (!idxConfigured()) return NextResponse.redirect(fallback, 307);
  const idxId = await primaryIdxId();
  if (!idxId) return NextResponse.redirect(fallback, 307);

  return NextResponse.redirect(new URL(`/listing/${idxId}-${mlsNumber}`, request.url), 308);
}
