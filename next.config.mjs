import { readFileSync } from "node:fs";

// Addresses of the old site's blog posts (they sat at the root, /<slug>)
const oldPostSlugs = JSON.parse(readFileSync(new URL("./content/legacy/_old-post-slugs.json", import.meta.url), "utf8"));

// Old /communities/lakewood-ranch/<slug>/ pages -> new /<slug> community pages.
// Kept in sync with legacySlugs in content/communities.ts.
const legacyCommunities = {
  "country-club-east": "country-club-east",
  "the-country-club": "the-country-club",
  "the-lake-club": "the-lake-club",
  "waterside-lakehouse-cove": "lakehouse-cove",
  "lakehouse-cove": "lakehouse-cove",
  "wild-blue": "wild-blue",
  "esplanade-at-azario": "esplanade-at-azario",
  "azario-at-esplanade": "esplanade-at-azario",
  "star-farms": "star-farms",
  "lorraine-lakes": "lorraine-lakes",
  "mallory-park": "mallory-park",
  "the-isles": "the-isles",
  // every other community from the old Areas of Expertise map
  "alcove": "alcove",
  "arbor-grande": "arbor-grande",
  "avanti": "avanti",
  "bridgewater": "bridgewater",
  "calusa-country-club": "calusa-country-club",
  "central-park": "central-park",
  "cresswind": "cresswind",
  "del-webb": "del-webb",
  "del-webb-catalina": "del-webb-catalina",
  "edgewater": "edgewater",
  "esplanade": "esplanade",
  "greenbrook": "greenbrook",
  "harmony": "harmony",
  "indigo": "indigo",
  "lakewood-national": "lakewood-national",
  "monterey": "monterey",
  "nautique": "nautique",
  "polo-run": "polo-run",
  "riverwalk": "riverwalk",
  "sapphire-point": "sapphire-point",
  "savanna": "savanna",
  "shellstone": "shellstone",
  "summerfield": "summerfield",
  "sweetwater": "sweetwater",
  "windward": "windward",
  "woodleaf-hammock": "woodleaf-hammock",
  "park-east-azario": "park-east",
  "park-east": "park-east",
  "saphire-point": "sapphire-point",
  "savanah": "savanna",
  "waterside-shoreview": "shoreview",
  "shoreview": "shoreview",
  "country-club": "the-country-club",
};
const legacyCommunityRedirects = Object.entries(legacyCommunities).map(([from, to]) => ({
  source: `/communities/lakewood-ranch/${from}`,
  destination: `/${to}`,
  permanent: true,
}));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    /*
     * MLS photo CDNs serve one ~2700px original per photo with no sized
     * variants, so listing images must be resized SOMEWHERE - but the feed
     * churns, so Vercel's optimizer billed ~60% of the hosting invoice in
     * transformations and cache writes. lib/image-loader.ts sends them to
     * wsrv.nl instead: same sized WebP for the visitor, zero image billing.
     *
     * To revert to Vercel's optimizer: remove loader/loaderFile and restore
     *   remotePatterns: [cdn.realtyfeed.com, dx41nk9nsacii.cloudfront.net,
     *     **.idxbroker.com, cdn.agentimagehosting.com],
     *   formats: ["image/webp"], minimumCacheTTL: 60*60*24*31
     */
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
};

nextConfig.redirects = async () => [
  // One search page. /search was a stub form that only handed off to
  // /listings; old links and printed material still land in the right place.
  { source: "/search", destination: "/listings", permanent: true },
  // Legacy AgentFire URLs from lakewoodranchlifestyle.com (keep their search equity)
  ...legacyCommunityRedirects,
  { source: "/communities", destination: "/#communities", permanent: true },
  { source: "/communities/lakewood-ranch", destination: "/#communities", permanent: true },
  { source: "/contact-us", destination: "/connect", permanent: true },
  { source: "/buy-with-us", destination: "/buy", permanent: true },
  { source: "/sell-with-us", destination: "/sell", permanent: true },
  { source: "/home-valuation", destination: "/whats-my-home-worth", permanent: true },
  { source: "/my-listings", destination: "/listings", permanent: true },
  { source: "/sold-listings", destination: "/listings", permanent: true },
  { source: "/curated-listings", destination: "/listings", permanent: true },
  { source: "/properties", destination: "/listings", permanent: true },
  { source: "/mortgage-calculator", destination: "/buy", permanent: true },
  { source: "/privacy-policy", destination: "/legal/privacy-policy", permanent: true },
  { source: "/accessibility", destination: "/legal/accessibility", permanent: true },
  { source: "/category/:cat*", destination: "/blog", permanent: true },
  // Tag and author archives are real pages (app/tag, app/author); the old
  // site split them and the blog over numbered pages, the new ones do not
  // Posts from the old site lived at /<slug>; every post is at /blog/<slug> now
  { source: `/:slug(${oldPostSlugs.join("|")})`, destination: "/blog/:slug", permanent: true },
  { source: "/tag/:tag/page/:n", destination: "/tag/:tag", permanent: true },
  { source: "/author/:author/page/:n", destination: "/author/:author", permanent: true },
  { source: "/blog/page/:n", destination: "/blog", permanent: true },
  { source: "/dmca-notice", destination: "/legal/dmca-notice", permanent: true },
  // /thank-you, /open-house and /coming-soon-listing are real pages again (content/legacy)
  { source: "/sitemap", destination: "/", permanent: true },
  // /mike-novak, /testimonials, /whats-my-home-worth, /vip-home-search, the
  // guides and every old blog post are real pages again (content/legacy)
];

export default nextConfig;
