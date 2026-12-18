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
];

export default nextConfig;
