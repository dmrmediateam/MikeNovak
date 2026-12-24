import { NextResponse, type NextRequest } from "next/server";

/**
 * Old-site search-result URLs -> the listings search, keeping what it can use.
 *
 *   /properties/zip-34293/5/?priceMin=490000&priceMax=790000&...
 *   /properties/zip-34275, NORTH VENICE, FL/?priceMin=850000&...
 *   /properties/dashboard/
 *
 * The ZIP and the price range carry over; page numbers and the old filters
 * the new search names differently are dropped. (/properties itself is a
 * plain redirect in next.config.)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const target = new URL("/listings", request.url);
  const zip = decodeURIComponent(path[0] ?? "").match(/^zip-(\d{5})\b/)?.[1];
  if (zip) {
    target.searchParams.set("postalCode", zip);
    const old = request.nextUrl.searchParams;
    const min = old.get("priceMin");
    const max = old.get("priceMax");
    if (min && /^\d+$/.test(min) && min !== "0") target.searchParams.set("minPrice", min);
    if (max && /^\d+$/.test(max)) target.searchParams.set("maxPrice", max);
  }
  return NextResponse.redirect(target, 308);
}
