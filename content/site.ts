import { communities, type Community } from "@/content/communities"
import { moreCommunities } from "@/content/communities-more";
/* ==========================================================================
   Site content — everything rendered on the page lives here.
   Swap this file's values per client; no component edits needed.
   ========================================================================== */

export interface NavLink {
  label: string;
  href: string;
}

export interface GalleryCard {
  /** Small letterspaced line above the title (omit to hide) */
  preTitle?: string;
  title: string;
  /** Underlined line below the title (omit to hide) */
  cta?: string;
  /** Longer text revealed on hover (overlay-style cards, e.g. areas) */
  description?: string;
  href: string;
  image: string;
}

export interface Listing {
  price: string;
  address: string;
  /** Matches the search filter values: single-family, condominium, townhouse, land */
  propertyType?: string;
  beds?: string;
  baths?: string;
  sqft?: string;
  /** e.g. "For Sale", "Pending", "Sold" */
  status?: string;
  mls?: string;
  image: string;
  href: string;
}

export interface TeamMember {
  name: string;
  /** e.g. "Founder & Lead Agent", "Buyer Specialist" */
  role: string;
  image: string;
  phone?: string;
  email?: string;
  license?: string;
  /** 1-2 sentence bio shown on the roster card */
  bio?: string;
  /** Optional link to a fuller profile (a standard SubPage works well) */
  href?: string;
}

export interface SubPage {
  /** URL segment, e.g. "buy" */
  slug: string;
  /** "standard" = editorial; "search" = IDX search; "connect" = contact; "listings" = listing grid; "team" = roster */
  type?: "standard" | "search" | "connect" | "listings" | "team";
  title: string;
  preTitle?: string;
  heroImage: string;
  intro?: string[];
  /** Alternating image/text split sections */
  sections?: { heading: string; text: string; image?: string }[];
  cta?: { label: string; href: string };
  /** Lakewood Ranch community slug: the page shows that community's live MLS listings */
  community?: string;
  /** Append the client's listings grid to a standard page (e.g. buy) */
  showListings?: boolean;
  /** Render the working property search (filters + results) on this page */
  search?: boolean;
  /** Compact search form (hands off to /listings), e.g. on the buy page */
  searchPanel?: { kicker?: string; title?: string };
  /** Grid of the agent's sold listings, e.g. on the sell page */
  recentClosings?: { intro?: string };
  /** Override the heading over the showListings grid */
  listingsHeading?: { kicker?: string; title?: string };
  /** Prepend the 3-step "What's your property worth?" wizard (e.g. sell) */
  valuation?: boolean;
  /** Full-bleed background for the valuation wizard (defaults to heroImage) */
  valuationImage?: string;
}

export interface SiteContent {
  /**
   * Which homepage design this client uses. Interior pages are shared;
   * the homepage carries the visual identity.
   * "classic" - light, centered serif hero, floating search card (default)
   * "noir"    - dark cinematic gallery: Ken Burns hero, listings rail
   * "estate"  - bright architectural split hero, marquee, hover showcase
   */
  homeVariant?: "classic" | "noir" | "estate";
  /** Brand palette — injected as CSS variables, overrides the defaults in globals.css */
  theme: {
    /** Primary brand color: headings, buttons, accents (original: #004F71) */
    primary: string;
    /** Secondary/muted color: body text, hero overlay tint (original: #88786A) */
    secondary: string;
    /** Page background (original: #FBF9F7) */
    background: string;
  };
  brand: {
    /** Wordmark text in the header and footer (used when no logo images) */
    name: string;
    tagline: string;
    /**
     * Optional logo images. `light` shows over the transparent hero nav,
     * `dark` shows on the scrolled white nav and can be reused in the footer.
     */
    /** light = over photos/dark panels, dark = on white; menu = optional variant for the side menu */
    logo?: { light: string; dark: string; menu?: string };
    /**
     * Brokerage or team logo. RULE: it always renders LARGER than the agent
     * logo/name (brokerage brand standards and advertising rules require it).
     * With no `logo` image it sits under the agent name, slightly wider; with
     * a `logo` image, components/BrandLogos.tsx puts it beside the agent logo
     * in the header, footer, and landing pages at a larger size.
     */
    brokerageLogo?: { light: string; dark: string; alt?: string };
    /** Brokerage emblem pinned to the bottom-right of the homepage hero */
    emblem?: string;
    /** Large faint mark used as a background decal on the homepage */
    decal?: string;
    /** Where the header logo links. Defaults to "/"; set per client scope. */
    homeHref?: string;
  };
  /**
   * First-visit splash (components/IntroSplash.tsx), on by default: the logo
   * rises in over the page canvas between two hairlines, once per browser.
   * `theme: "dark"` puts it on the primary color with the light logo;
   * `logo` overrides the image; `tagline` adds a small caps line beneath.
   * Turn it off with `splash: { enabled: false }`.
   */
  splash?: {
    enabled?: boolean;
    theme?: "light" | "dark";
    logo?: string;
    tagline?: string;
    /** Show the agent wordmark beside `logo` (brokerage seal + name lockup) */
    lockup?: boolean;
  };
  meta: {
    title: string;
    description: string;
    /** Production origin, no trailing slash (canonicals, sitemap, JSON-LD) */
    siteUrl?: string;
  };
  /**
   * Ad + analytics wiring. The Google Ads conversion id and labels are NOT
   * secrets (they ship in the page source of every site that uses them), so
   * they live here rather than in env and tracking works on deploy.
   * NEXT_PUBLIC_GTM_ID / _GA4_ID / _GOOGLE_ADS_ID still override.
   */
  analytics?: {
    /** Google Ads conversion id, e.g. "AW-17640808645" */
    googleAdsId?: string;
    /** GA4 measurement id, e.g. "G-XXXXXXXXXX" */
    ga4Id?: string;
    /**
     * Label of the ONE Google Ads lead conversion every lead form reports to
     * (the part after the slash in send_to "AW-…/label"). Values per form
     * are set in lib/analytics.ts.
     */
    leadConversionLabel?: string;
    /**
     * Market median home price, used to value a lead that carries no home
     * price of its own (the sell-page valuation wizard, "Not sure" bands).
     */
    defaultHomeValue?: number;
  };
  hero: {
    preTitle: string;
    title: string;
    /** Supporting line under the headline */
    lede?: string;
    /** Optional background video; the image is used as poster/fallback */
    video?: {
      webm?: string;
      mp4?: string;
      /** Vertical cut served to portrait phones (sharper and lighter than cropping the landscape file) */
      mobileMp4?: string;
    };
    image: string;
  };
  searchBar: {
    placeholder: string;
    ctaLabel: string;
    ctaHref: string;
  };
  nav: {
    left: NavLink[];
    right: NavLink[];
    /** Hamburger side-menu links */
    menu: NavLink[];
  };
  /**
   * "Featured Properties" band on the homepage highlighting the client's own
   * active listings. Live data comes from IDX Broker when IDX_API_KEY is set
   * in the deployment env; `listings` here is the manual fallback. Hidden when
   * neither yields listings.
   */
  featured?: { title: string; subtitle?: string; listings?: Listing[] };
  /** Interior pages, rendered at /<slug> (or /<client>/<slug>) */
  pages: SubPage[];
  /**
   * IDX Broker hookup. Set the client's IDX subdomain (e.g. "eaganluxury" for
   * eaganluxury.idxbroker.com) and the search page embeds their hosted search.
   * Omit to show a "search coming soon" panel instead.
   */
  idx?: {
    subdomain?: string;
    searchPath?: string;
    /**
     * Custom domain the client's IDX-hosted pages live on (e.g.
     * "search.client.com", set up as a CNAME to subdomains.idxbroker.com and
     * enabled in the IDX control panel). Listings we cannot render natively
     * redirect here rather than to idxbroker.com. Falls back to
     * <subdomain>.idxbroker.com.
     */
    publicHost?: string;
  };
  /** Contact details for the connect page and footer */
  contact?: { phone?: string; email?: string };
  /**
   * Team roster, rendered by a page with type: "team". Individual agents
   * simply omit this. Team sites keep `about` as the founder/lead spotlight
   * (the pattern every reference team site uses) and link here for the
   * full roster.
   */
  team?: {
    /** Small line above the grid, e.g. "Nine specialists. One standard." */
    tagline?: string;
    members: TeamMember[];
  };
  /**
   * Regulatory/compliance values. Boilerplate legal pages (privacy, terms,
   * accessibility, fair housing) and the footer compliance accordion render
   * from these. MLS disclaimer text should be the client's MLS-required
   * paragraph; a generic "deemed reliable" fallback ships by default.
   */
  legal?: {
    licenseNumber?: string;
    licenseState?: string;
    mlsName?: string;
    mlsDisclaimer?: string;
    governingLaw?: string;
    stateCivilRightsAgency?: string;
    lastUpdated?: string;
  };
  /**
   * Ad landing pages (/home-value, /buyers). Stripped header with no nav links,
   * because a landing page that offers ten ways to leave converts worse than one
   * that offers a form. Accents are injected as CSS variables on the wrapper.
   */
  landing?: {
    /** Accent used for eyebrows, rules, and the submit button */
    accent: string;
    /** Lighter accent for hero eyebrows and outlines on dark ground */
    accentLight: string;
    /** Palest accent for small caps on glass */
    accentPale: string;
    /** Marketing line for the landing hero and footer */
    tagline: string;
    /** Title / credentials shown under the agent's name */
    designations: string[];
    /** Spelled-out credentials for the landing footer */
    designationsLong: string;
    /** Communities listed on landing pages; href links to a real page */
    communities: { label: string; href?: string }[];
    /** How the market is described in eyebrows, e.g. "Naples, Florida" */
    serviceArea: string;
    /** Brokerage license number for the landing footer disclosure */
    brokerageLicense?: string;
    /** /buyers hero headline (defaults to a neutral line) */
    buyersTitle?: string;
    /** /home-value hero headline (defaults to a neutral line) */
    homeValueTitle?: string;
    /** /buyers hero background (falls back to hero.image) */
    buyersImage?: string;
    /** /home-value hero background (falls back to hero.image) */
    homeValueImage?: string;
    /** Agent portrait for landing pages (falls back to about.image) */
    portrait?: string;
    /** /buyers brokerage-authority background (falls back to cta.image) */
    brandImage?: string;
    /** Numbered points in the /buyers brokerage-authority section */
    brokeragePoints?: { title: string; body: string }[];
    /** Buyer price bands on /buyers, low to high (defaults to $1M+ luxury bands) */
    priceBands?: string[];
    /** Bands that count as qualified for ad bidding (defaults to all but the lowest) */
    qualifiedBands?: string[];
  };
  /**
   * Registration gate on listing detail pages. The listing still renders (and
   * indexes) underneath; only a modal overlays it. freeViews 0 asks on the
   * first listing; dismissible adds a "Not now" link.
   */
  listingGate?: {
    enabled: boolean;
    freeViews: number;
    dismissible: boolean;
    heading: string;
    subheading: string;
  };
  /** Elfsight All-in-One Reviews widget, loaded site-wide (layout is set in the Elfsight dashboard) */
  reviews?: { elfsightAppId: string };
  /** Elfsight reviews widget shown in its own band on the homepage, above the areas section */
  homeReviews?: { elfsightAppId: string; eyebrow?: string; title: string; moreHref?: string };
  /** Optional proof-point band rendered after the intro (e.g. "40+ / Years") */
  stats?: { value: string; label: string }[];
  services: GalleryCard[];
  intro: {
    title: string;
    /** Small caps line above the title */
    eyebrow?: string;
    /** Photograph beside the intro band */
    image?: string;
    paragraphs: string[];
    ctaLabel: string;
    ctaHref: string;
  };
  areas: GalleryCard[];
  /**
   * Optional community explorer data. When set, the classic homepage renders
   * the interactive Community Explorer in place of the areas gallery.
   */
  communities?: Community[];
  communitiesSection?: { eyebrow?: string; title?: string; lede?: string };
  about: {
    title: string;
    subtitle: string;
    image: string;
    /** "portrait" (default) = circular headshot; "photo" = wide team photo */
    imageStyle?: "portrait" | "photo";
    /** Optional square headshot shown beside the homepage statement, linking down to #about */
    avatar?: string;
    /** Alternate plain paragraphs and bolded lead-ins */
    blocks: { heading?: string; text: string }[];
  };
  cta: {
    title: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
    image: string;
  };
  footer: {
    agentName: string;
    brokerage: string;
    links: NavLink[];
    socials: { platform: "instagram" | "facebook" | "linkedin"; href: string }[];
    addressLines: string[];
    newsletter: {
      heading: string;
      tagline: string;
      consent: string;
    };
    copyright: string;
    /** Optional compliance row: Equal Housing logo + license/brokerage line */
    compliance?: { image: string; text: string };
  };
}

/* --------------------------------------------------------------------------
   CLIENT: Mike Novak (mike-novak) - homepage variant "classic"
   Fill every field below for this client; see CLAUDE.md for the playbook.
   -------------------------------------------------------------------------- */

/* Entrance-sign photos under ~1200px wide stay on cards only; their pages get
   the sharp Lakewood Ranch aerial as the header instead of a blurry crop. */
const lowResSigns = new Set([
  "alcove", "avanti", "calusa-country-club", "del-webb", "greenbrook", "monterey",
  "nautique", "polo-run", "riverwalk", "shellstone", "summerfield", "windward",
]);

const communityPages: SubPage[] = [...communities, ...moreCommunities].map((c) => ({
  slug: c.slug,
  title: c.name,
  preTitle: "Lakewood Ranch Neighborhood",
  heroImage: c.heroImage ?? (lowResSigns.has(c.slug) ? "/video/hero-poster.jpg" : c.image),
  intro: c.page.intro,
  sections: c.page.sections,
  community: c.slug,
  cta: { label: `Ask Mike About ${c.name}`, href: "/connect" },
}));

const consent =
  "I agree to be contacted by Mike Novak, Coldwell Banker Realty, via call, email, and text for real estate services. To opt out, reply 'stop' at any time or reply 'help' for assistance. You can also click the unsubscribe link in the emails. Message and data rates may apply. Message frequency may vary.";

export const site: SiteContent = {
  homeVariant: "classic",
  theme: {
    // Coldwell Banker Blue · Cool Gray · Picket Fence White (style sheet v5)
    primary: "#012169",
    secondary: "#63666A",
    background: "#FFFFFF",
  },
  brand: {
    name: "Mike Novak",
    tagline: "Realtor® · Coldwell Banker Realty",
    // Typeset in Coldwell Sans; the Global Luxury seal always renders larger (brand rule)
    logo: {
      light: "/brand/mike-novak-wordmark-light.svg",
      dark: "/brand/mike-novak-wordmark-dark.svg",
    },
    brokerageLogo: {
      light: "/brand/cb-global-luxury-seal.svg",
      dark: "/brand/cb-global-luxury-seal.svg",
      alt: "Coldwell Banker Global Luxury",
    },
  },
  splash: { theme: "light", logo: "/brand/cb-global-luxury-seal.svg", lockup: true, tagline: "Lakewood Ranch, Florida" },
  meta: {
    siteUrl: "https://lakewoodranchlifestyle.com",
    title: "Lakewood Ranch Homes for Sale | Mike Novak, Realtor®",
    description:
      "Buy or sell in Lakewood Ranch, Florida with Mike Novak, Coldwell Banker Realty. 28+ years of experience in golf, gated, lakefront and new construction communities.",
  },
  analytics: {
    // Mike's Google Ads account (Mike Novak - Realtor, 567-942-7374)
    googleAdsId: "AW-11127326556",
    // The GA4 property the old WordPress site reported to, kept so history continues
    ga4Id: "G-5S45GN03X8",
    // "Website Conversion (Dynamic Value)", the one action every lead form reports to
    leadConversionLabel: "MyyxCI-MkdcdENyO9rkp",
    // Redfin, Lakewood Ranch median sale price ($602K), rounded
    defaultHomeValue: 600_000,
  },
  hero: {
    preTitle: "Find your dream home in",
    title: "Lakewood Ranch, Florida",
    video: { mp4: "/video/hero.mp4" },
    image: "/video/hero-poster.jpg",
  },
  searchBar: {
    placeholder: "Address, community or ZIP",
    ctaLabel: "Let's Talk",
    ctaHref: "/connect",
  },
  /* Links carried over from the old site's header (its Menu dropdown, Let's
     Talk button and listings links), pointed at each page's address here. */
  nav: {
    left: [
      { label: "For Buyers", href: "/buy" },
      { label: "For Sellers", href: "/sell" },
      { label: "Neighborhoods", href: "/#communities" },
    ],
    right: [
      { label: "About Me", href: "/mike-novak" },
      { label: "Let's Talk", href: "/connect" },
    ],
    menu: [
      { label: "For Buyers", href: "/buy" },
      { label: "For Sellers", href: "/sell" },
      { label: "Testimonials", href: "/testimonials" },
      { label: "Neighborhoods of Lakewood Ranch", href: "/#communities" },
      { label: "VIP Home Search", href: "/vip-home-search" },
      { label: "My Listings", href: "/listings" },
      { label: "About Me", href: "/mike-novak" },
      { label: "Blog", href: "/blog" },
      { label: "Resources", href: "/resources" },
      { label: "Let's Talk", href: "/connect" },
    ],
  },
  contact: { phone: "941-899-5466", email: "mikenovakrealtor@gmail.com" },
  legal: {
    licenseState: "Licensed in Florida",
    mlsName: "Stellar MLS",
    governingLaw: "the State of Florida",
    stateCivilRightsAgency: "Florida Commission on Human Relations",
    lastUpdated: "December 2026",
  },
  featured: {
    title: "Featured Properties",
    subtitle: "Mike's Current Listings",
    // Mike's own listings (Stellar MLS), copied from his old site on 2026-12-21.
    // Once IDX_API_KEY is set, live featured listings replace/lead these; prune sold ones then.
    listings: [
      {
        price: "$1,825,000",
        address: "832 Blue Shell Loop, Sarasota",
        propertyType: "single-family",
        beds: "3",
        baths: "3",
        sqft: "3,072",
        status: "For Sale",
        mls: "A4705320",
        image: "/listings/A4705320.jpg",
        href: "/listings?address=832%20Blue%20Shell%20Loop",
      },
      {
        price: "$1,698,000",
        address: "844 Blue Shell Loop, Sarasota",
        propertyType: "single-family",
        beds: "3",
        baths: "2",
        sqft: "2,871",
        status: "For Sale",
        mls: "A4705322",
        image: "/listings/A4705322.jpg",
        href: "/listings?address=844%20Blue%20Shell%20Loop",
      },
      {
        price: "$839,000",
        address: "4856 Coastal Days Lane, Bradenton",
        propertyType: "single-family",
        beds: "3",
        baths: "3",
        sqft: "2,650",
        status: "Pending",
        mls: "A4713756",
        image: "/listings/A4713756.jpg",
        href: "/listings?address=4856%20Coastal%20Days%20Lane",
      },
      {
        price: "$750,000",
        address: "12427 Daisy Place, Bradenton",
        propertyType: "single-family",
        beds: "5",
        baths: "3",
        sqft: "2,878",
        status: "For Sale",
        mls: "A4712555",
        image: "/listings/A4712555.jpg",
        href: "/listings?address=12427%20Daisy%20Place",
      },
      {
        price: "$485,000",
        address: "11523 61st Street E, Parrish",
        propertyType: "single-family",
        beds: "4",
        baths: "3",
        sqft: "2,550",
        status: "For Sale",
        mls: "A4714311",
        image: "/listings/A4714311.jpg",
        href: "/listings?address=11523%2061st%20Street%20E",
      },
      {
        price: "$369,900",
        address: "6528 166th Place E, Parrish",
        propertyType: "single-family",
        beds: "3",
        baths: "2",
        sqft: "2,007",
        status: "For Sale",
        mls: "A4708027",
        image: "/listings/A4708027.jpg",
        href: "/listings?address=6528%20166th%20Place%20E",
      },
      {
        price: "$359,995",
        address: "5311 White Sand Cove, Bradenton",
        propertyType: "single-family",
        beds: "2",
        baths: "2",
        sqft: "1,557",
        status: "For Sale",
        mls: "A4705319",
        image: "/listings/A4705319.jpg",
        href: "/listings?address=5311%20White%20Sand%20Cove",
      },
      {
        price: "$319,900",
        address: "12121 Trailhead Drive, Bradenton",
        propertyType: "single-family",
        beds: "3",
        baths: "2",
        sqft: "1,673",
        status: "For Sale",
        mls: "A4709753",
        image: "/listings/A4709753.jpg",
        href: "/listings?address=12121%20Trailhead%20Drive",
      },
      {
        price: "$274,900",
        address: "14251 Lilac Sky Terrace, Bradenton",
        propertyType: "single-family",
        beds: "3",
        baths: "2",
        sqft: "1,352",
        status: "For Sale",
        mls: "A4701441",
        image: "/listings/A4701441.jpg",
        href: "/listings?address=14251%20Lilac%20Sky%20Terrace",
      },
    ],
  },
  pages: [
    {
      slug: "listings",
      type: "listings",
      title: "Lakewood Ranch Homes for Sale",
      preTitle: "Active and Recently Sold",
      heroImage: "/video/hero-poster.jpg",
      intro: [
        "Search every home for sale across Lakewood Ranch, Sarasota, Bradenton, University Park, Parrish and Venice, updated straight from the MLS.",
      ],
    },
    {
      slug: "buy",
      title: "Buy with Mike",
      preTitle: "Buying in Lakewood Ranch",
      heroImage: "/photos/clubhouse-aerial.jpg",
      intro: [
        "Most of my buyers are moving here from out of state, often from Connecticut, Rhode Island, Illinois, Texas and California, and most are looking for some mix of golf, a gate, a lake view or a brand-new home.",
        "Lakewood Ranch has dozens of villages and each one plays by different rules: HOA and CDD fees, club memberships, builder incentives, school zones. My job is to narrow the field quickly and make sure there are no surprises after you move in.",
      ],
      sections: [
        {
          heading: "Start with How You Want to Live",
          text: "Is golf a must? Do schools matter? New construction or resale, financing or cash, and what budget feels comfortable? Those answers cut the list from fifty neighborhoods to three or four, and that is where we start touring.",
          image: "/photos/pickleball.jpg",
        },
        {
          heading: "Buying from Out of State",
          text: "Video tours, honest notes on each street, and a clear timeline make it possible to shop from afar and fly in only when it counts. I coordinate inspections, lenders and closing so the process keeps moving while you are still back home.",
          image: "/photos/lake-dock.jpg",
        },
        {
          heading: "New Construction, Represented",
          text: "The builder's sales team works for the builder. Having your own agent costs you nothing and gives you someone to compare lots, read the contract, and push on incentives and upgrades on your behalf.",
          image: "/photos/clubhouse-kitchen.jpg",
        },
      ],
      cta: { label: "Start Your Search", href: "/listings" },
      searchPanel: { kicker: "Search the Market", title: "Find Your Lakewood Ranch Home" },
      showListings: true,
      listingsHeading: { kicker: "Portfolio", title: "Active & Recently Sold" },
    },
    {
      slug: "sell",
      title: "What's My Home Worth?",
      preTitle: "Selling in Lakewood Ranch",
      heroImage: "/photos/home-exterior.jpg",
      intro: [
        "Selling in Lakewood Ranch is about more than a sign in the yard. You need a price grounded in what is actually closing in your village, a presentation that stands out online, and a plan that reaches buyers before they ever fly in.",
      ],
      sections: [
        {
          heading: "Pricing from Real Neighborhood Data",
          text: "Automated estimates miss what drives value here: the view behind the home, the club membership, the CDD balance, the builder and the upgrades. I price from current closings in your village and position your home to draw competition.",
          image: "/photos/home-dusk.jpg",
        },
        {
          heading: "Presentation That Sells",
          text: "Professional photography, video and clear, honest copy make your home the one buyers save and schedule. Out-of-state buyers decide from their phones first, so that first impression matters most.",
          image: "/photos/clubhouse-lounge.jpg",
        },
        {
          heading: "Coldwell Banker Reach",
          text: "Your listing goes out through Coldwell Banker's national network and Global Luxury marketing, reaching relocation buyers in the markets that send the most people to Lakewood Ranch.",
          image: "/photos/aerial-amenities.jpg",
        },
        {
          heading: "A Calm, Managed Process",
          text: "From prep to inspection, appraisal and closing, I handle the details and the negotiation so you can focus on what comes next.",
          image: "/photos/lakeside-pavilion.jpg",
        },
      ],
      cta: { label: "Request a Valuation", href: "/connect" },
      valuation: true,
      recentClosings: {
        intro: "A selection of homes recently closed across Lakewood Ranch.",
      },
      valuationImage: "/video/hero-poster.jpg",
    },
    {
      slug: "connect",
      type: "connect",
      title: "Let's Talk",
      preTitle: "Call or Text 941-899-5466",
      heroImage: "/photos/aerial-amenities.jpg",
      intro: [
        "Whether you are relocating, moving within the Ranch, or just curious what your home would sell for, a short conversation is the best place to start. Call or text anytime, or send a note below.",
      ],
    },
    ...communityPages,
  ],
  listingGate: {
    enabled: true,
    freeViews: 0,
    dismissible: false,
    heading: "See the full property details",
    subheading:
      "Tell me where to send the details and I will follow up with photos, disclosures, and anything the MLS does not show.",
  },
  landing: {
    accent: "#012169",
    accentLight: "#418FDE",
    accentPale: "#D9E8F8",
    tagline: "Deep local expertise, data-driven strategy and personal attention.",
    designations: ["Realtor®", "Coldwell Banker Realty"],
    designationsLong: "Realtor® · Coldwell Banker Realty · Coldwell Banker Global Luxury",
    communities: communities.map((c) => ({ label: c.name, href: `/${c.slug}` })),
    serviceArea: "Lakewood Ranch, Florida",
    buyersTitle: "Find Your Home in Lakewood Ranch",
    homeValueTitle: "What Is Your Lakewood Ranch Home Worth?",
    portrait: "/photos/mike-novak-portrait.jpg",
    priceBands: ["Under $600K", "$600K to $900K", "$900K to $1.5M", "$1.5M to $2.5M", "$2.5M+"],
  },
  stats: [
    { value: "28+", label: "Years in Real Estate" },
    { value: "1,164", label: "Homes Sold" },
    { value: "99", label: "Five-Star Reviews" },
  ],
  services: [
    {
      preTitle: "Relocation and local buyers",
      title: "Buy with Mike",
      description:
        "Moving to Lakewood Ranch or across town, Mike narrows the villages to the few that fit, then guides every showing, offer and closing step.",
      cta: "Start your search",
      href: "/buy",
      image: "/photos/lake-dock.jpg",
    },
    {
      preTitle: "Free home valuation",
      title: "Sell with Mike",
      description:
        "Start with a free valuation built on recent Lakewood Ranch sales, then a marketing plan that puts your home in front of the right buyers.",
      cta: "What's my home worth?",
      href: "/sell",
      image: "/photos/home-exterior.jpg",
    },
    {
      preTitle: "Updated from the MLS",
      title: "Search Homes",
      description:
        "Browse homes for sale across Lakewood Ranch and filter by community, price, beds and more.",
      cta: "View properties",
      href: "/listings",
      image: "/photos/clubhouse-aerial.jpg",
    },
  ],
  intro: {
    eyebrow: "Life in Lakewood Ranch",
    title: "More Than Beautiful Homes, a Way of Living",
    image: "/photos/lakeside-pavilion.jpg",
    paragraphs: [
      "Lakewood Ranch is one of Florida's most desirable places to call home: award-winning golf, top-rated schools, farmers markets, local restaurants and year-round sunshine, all a short drive from the Gulf beaches.",
      "As a Lakewood Ranch resident and Realtor® with Coldwell Banker Realty, I help buyers and sellers move with confidence, combining deep local knowledge, data-driven strategy and personal attention at every step.",
    ],
    ctaLabel: "Explore Neighborhoods",
    ctaHref: "#communities",
  },
  areas: communities.map((c) => ({
    title: c.name,
    description: c.tagline,
    href: `/${c.slug}`,
    image: c.image,
  })),
  communities,
  // Elfsight All-in-One Reviews | Mike Novak Realtor
  homeReviews: {
    elfsightAppId: "e99aebbd-226a-4e7f-b68c-95e361e9b5ac",
    eyebrow: "Client Reviews",
    title: "What Mike's Clients Say",
    moreHref: "/testimonials",
  },
  communitiesSection: {
    eyebrow: "Lakewood Ranch Communities",
    title: "Our Areas of Expertise",
    lede: "From gated golf communities to new lakefront living, these are the neighborhoods Mike knows street by street.",
  },
  about: {
    title: "Meet Mike Novak",
    subtitle: "Your Lakewood Ranch Real Estate Expert",
    image: "/photos/mike-novak-portrait.jpg",
    blocks: [
      {
        text: "With more than 28 years of experience and a family legacy in real estate, Mike Novak brings real passion and knowledge to every client. Clients know him for integrity, clear communication and results.",
      },
      {
        heading: "A Local Who Lives It",
        text: "Mike is a proud Lakewood Ranch resident. He knows the villages, the clubs and the builders from the inside, and his relaxed, confident approach keeps buying or selling enjoyable instead of stressful.",
      },
      {
        heading: "Personal Care, Professional Strategy",
        text: "Buying or selling a home is one of life's biggest decisions. Mike pairs personal attention with a clear plan so clients reach their goals and feel at ease throughout the process.",
      },
      {
        heading: "Backed by Coldwell Banker",
        text: "Mike works with Coldwell Banker Realty and the award-winning resources of the Joe Murphy Team, which has sold 1,164 homes in the past 15 years.",
      },
    ],
  },
  cta: {
    title: "Let's Talk About Your Move",
    description:
      "Relocating, moving within the Ranch, or wondering what your home is worth? Call or text Mike at 941-899-5466, or send a quick note.",
    buttonLabel: "Contact Mike",
    buttonHref: "/connect",
    image: "/photos/aerial-amenities.jpg",
  },
  footer: {
    agentName: "Mike Novak",
    brokerage: "Coldwell Banker Realty",
    links: [
      { label: "Home", href: "/" },
      { label: "Neighborhoods", href: "/#communities" },
      { label: "Search Homes", href: "/listings" },
      { label: "Buy with Mike", href: "/buy" },
      { label: "Sell with Mike", href: "/sell" },
      { label: "Blog", href: "/blog" },
      { label: "Let's Talk", href: "/connect" },
    ],
    socials: [
      { platform: "instagram", href: "https://www.instagram.com/mikenovak.realtor/" },
      { platform: "facebook", href: "https://www.facebook.com/mikenovakrealestate" },
    ],
    addressLines: ["8334 Market St", "Lakewood Ranch, FL 34202"],
    newsletter: {
      heading: "Lakewood Ranch, in Your Inbox",
      tagline: "New listings, community news and market updates.",
      consent,
    },
    copyright: `Copyright ${new Date().getFullYear()} Mike Novak · Coldwell Banker Realty`,
  },
};
