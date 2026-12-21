import { communities } from "@/content/communities";
import { moreCommunities } from "@/content/communities-more";

/* ==========================================================================
   Lakewood Ranch communities -> MLS subdivision names.

   Stellar MLS records subdivisions the way the plat was filed, not the way
   people say them: "Country Club East" is a dozen "LAKEWOOD RANCH COUNTRY
   CLUB EAST SUBPHASE ..." records, "The Lake Club" is "LAKE CLUB PH I/II/...".
   A visitor (or a community page) asks for the marketing name; the search
   layer expands it to every MLS subdivision that belongs to it.

   `include` terms are matched as substrings against normalized MLS names,
   `exclude` drops look-alikes (Country Club vs Country Club East), and every
   result is kept inside Lakewood Ranch ZIP codes so a generic name such as
   "Harmony" or "Central Park" never pulls in a namesake elsewhere in Florida.
   Shared by server (search) and client (autocomplete), so no server-only.
   ========================================================================== */

export interface CommunityRef {
  slug: string;
  name: string;
  /** One of Mike's featured communities */
  mike: boolean;
  /** Has its own page at /<slug> */
  hasPage: boolean;
}

export interface CommunityTerms {
  include: string[];
  exclude?: string[];
}

/** Lakewood Ranch spans Manatee and Sarasota counties across these ZIPs */
export const LWR_ZIPS = ["34202", "34203", "34211", "34212", "34240", "34241", "34243"];

/*
 * Checked against Stellar MLS on 2026-12-21. The feed's aw_subdivision is a
 * contains match, so one term covers every phase record ("Country Club East
 * At Lakewd Rnch", "Clubside At Country Club East Ph V", ...). Exclude terms
 * name communities whose records contain this one's term; their listings are
 * subtracted (Country Club East from The Country Club, Park East from Azario).
 */
const TERMS: Record<string, CommunityTerms> = {
  "the-country-club": { include: ["lakewood ranch country club"], exclude: ["country club east"] },
  "country-club-east": { include: ["country club east"] },
  "the-lake-club": { include: ["lake club"] },
  "lakehouse-cove": { include: ["lakehouse cove"] },
  "wild-blue": { include: ["wild blue"] },
  "esplanade-at-azario": { include: ["azario"], exclude: ["park east"] },
  "the-isles": { include: ["isles at lakewood"] },
  esplanade: { include: ["esplanade"], exclude: ["azario"] },
  "del-webb": { include: ["del webb"], exclude: ["catalina"] },
  "del-webb-catalina": { include: ["catalina"] },
  "calusa-country-club": { include: ["calusa country club"] },
  "woodleaf-hammock": { include: ["woodleaf"] },
};

const ALIASES: Record<string, string> = {
  "wild blue": "wild-blue",
  "wild blue at waterside": "wild-blue",
  azario: "esplanade-at-azario",
  "esplanade azario": "esplanade-at-azario",
  savanah: "savanna",
  savannah: "savanna",
  "saphire point": "sapphire-point",
  "lake club": "the-lake-club",
  "country club": "the-country-club",
  "lakewood ranch country club": "the-country-club",
  "cc east": "country-club-east",
  isles: "the-isles",
  "lake house cove": "lakehouse-cove",
  "del webb lakewood ranch": "del-webb",
  "catalina": "del-webb-catalina",
};

/** lowercase, "&" -> "and", punctuation stripped, single spaces */
export function normalizeName(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

/** Name as people say it: no leading "the", no trailing "at lakewood ranch" */
function key(value: string): string {
  return normalizeName(value).replace(/^the /, "").replace(/ at lakewood ranch$/, "");
}

export const allCommunities: CommunityRef[] = [
  ...communities.map((c) => ({ slug: c.slug, name: c.name, mike: true, hasPage: true })),
  ...moreCommunities.map((c) => ({ slug: c.slug, name: c.name, mike: false, hasPage: true })),
  { slug: "solera", name: "Solera", mike: false, hasPage: false },
].sort((a, b) => key(a.name).localeCompare(key(b.name)));

const bySlug = new Map(allCommunities.map((c) => [c.slug, c]));
const byKey = new Map<string, CommunityRef>();
for (const c of allCommunities) {
  byKey.set(key(c.name), c);
  byKey.set(key(c.slug.replace(/-/g, " ")), c);
}
for (const [alias, slug] of Object.entries(ALIASES)) {
  const c = bySlug.get(slug);
  if (c) byKey.set(key(alias), c);
}

/** "Country Club East", "country-club-east", "the lake club" -> the community, or undefined */
export function resolveCommunity(text: string | undefined | null): CommunityRef | undefined {
  if (!text) return undefined;
  return byKey.get(key(text)) ?? bySlug.get(text.trim().toLowerCase());
}

export function communityTerms(slug: string): CommunityTerms {
  const c = bySlug.get(slug);
  return TERMS[slug] ?? { include: [c ? key(c.name) : key(slug.replace(/-/g, " "))] };
}

/** Does an MLS subdivision name belong to this community? */
export function subdivisionMatches(slug: string, mlsName: string | undefined): boolean {
  if (!mlsName) return false;
  const { include, exclude } = communityTerms(slug);
  const n = normalizeName(mlsName);
  return include.some((t) => n.includes(t)) && !(exclude ?? []).some((t) => n.includes(t));
}
