/* ==========================================================================
   Mike Novak's priority neighborhoods, in his order (Typeform intake,
   Dec 17 2026). One source for the homepage Community Explorer, the
   community pages (/<slug>), the search defaults (site.areas) and the
   landing-page community strip.

   Facts are taken from the community pages on his previous site
   (lakewoodranchlifestyle.com/communities/lakewood-ranch/...). Tags only
   claim what those pages state: a community without a stated golf course,
   gate, lake frontage or active building is not tagged for it.
   ========================================================================== */

export type CommunityTag = "golf" | "gated" | "lakefront" | "new-construction";

export const communityTagLabels: Record<CommunityTag, string> = {
  golf: "Golf",
  gated: "Gated",
  lakefront: "Lakefront",
  "new-construction": "New construction",
};

export interface Community {
  slug: string;
  name: string;
  /** One line shown in the explorer list */
  tagline: string;
  /** Two or three sentences shown on the explorer stage */
  summary: string;
  tags: CommunityTag[];
  /** Short proof points on the explorer stage, e.g. "550 acres" */
  facts: string[];
  /** Explorer + card image (entrance monument unless noted) */
  image: string;
  /** Community page hero (falls back to image) */
  heroImage?: string;
  /** Old AgentFire slug(s) under /communities/lakewood-ranch/, for 301s */
  legacySlugs: string[];
  page: {
    intro: string[];
    sections: { heading: string; text: string; image?: string }[];
  };
}

export const communities: Community[] = [
  {
    slug: "country-club-east",
    name: "Country Club East",
    tagline: "Gated golf living with a close-knit feel",
    summary:
      "A gated, master-planned community built around a championship golf course, with three community pools and quick access to Sarasota and Bradenton. It suits families, retirees and working professionals alike.",
    tags: ["golf", "gated"],
    facts: ["Championship golf", "3 community pools", "Custom and semi-custom homes"],
    image: "/communities/country-club-east.jpg",
    heroImage: "/video/hero-poster.jpg",
    legacySlugs: ["country-club-east"],
    page: {
      intro: [
        "Country Club East is one of the most requested addresses in Lakewood Ranch: a gated golf community where resort-style amenities meet a genuinely neighborly culture.",
        "Homes here are custom and semi-custom, many with golf-course and water views, and the location keeps shopping, top-rated schools, medical care and business parks a short drive away.",
      ],
      sections: [
        {
          heading: "Built Around the Course",
          text: "Life in Country Club East centers on a world-class golf course, surrounded by mature landscaping and three community pools. Ravelston Boulevard and Players Drive are the main ways in, in the south corner of the Ranch.",
        },
        {
          heading: "Comparing Golf Communities?",
          text: "Buyers who love Country Club East usually look at The Country Club and Esplanade at Azario too. I can walk you through how the homes, fees and club options differ before you tour.",
        },
      ],
    },
  },
  {
    slug: "the-country-club",
    name: "The Country Club",
    tagline: "The Ranch's original golf address",
    summary:
      "An established gated community around the private Lakewood Ranch Golf & Country Club. Club membership is optional, and the neighborhoods range from maintenance-free villas to estate homes on golf and lake lots.",
    tags: ["golf", "gated"],
    facts: ["44,000 sq ft clubhouse", "Membership optional", "Golf and lakefront estates"],
    image: "/communities/the-country-club.jpg",
    legacySlugs: ["the-country-club"],
    page: {
      intro: [
        "The Country Club at Lakewood Ranch is one of Florida's most respected golf addresses, without the stuffy formality. It sits on land once owned by a famous Milwaukee brewing family and has matured into a community with real variety.",
        "Membership in the Lakewood Ranch Golf & Country Club is optional, so you can choose the home first and the club second.",
      ],
      sections: [
        {
          heading: "A Neighborhood for Every Stage",
          text: "Intimate enclaves like Wexford, Sand Hills, Silverwood and Edenmore offer maintenance-free living. Canterbury, Thornhill, Riviera and Miramar hold single-family estates, and Greystone, La Cantera and Highfield are home to showpiece residences on premium golf and lakefront lots.",
        },
        {
          heading: "The Club",
          text: "The 44,000-square-foot Italian-inspired clubhouse has formal and casual dining, a wine cellar, event space and a pro shop, alongside a separate 13,000-square-foot athletic center.",
        },
      ],
    },
  },
  {
    slug: "the-lake-club",
    name: "The Lake Club",
    tagline: "Tuscan-inspired custom estates on the water",
    summary:
      "A gated, Tuscan-inspired enclave on 1,500 acres of lakes and preserve, and the most exclusive non-golf address in Lakewood Ranch. Homes are true custom estates from the region's top luxury builders.",
    tags: ["gated", "lakefront"],
    facts: ["1,500 acres", "Custom estate homes", "Private resort amenities"],
    image: "/communities/the-lake-club-sign.jpg",
    heroImage: "/communities/the-lake-club.jpg",
    legacySlugs: ["the-lake-club"],
    page: {
      intro: [
        "Driving into The Lake Club feels like arriving at a private Italian estate: cobblestone entry roads, stone bridges over quiet lakes, and custom homes with real architectural character.",
        "It is Lakewood Ranch's most exclusive non-golf community, gated and set on 1,500 acres of lakes and preserve.",
      ],
      sections: [
        {
          heading: "Built by the Best in Southwest Florida",
          text: "Anchor Builders, Arthur Rutenberg Homes, John Cannon Homes, Lee Wetherington Homes and Stock Signature Homes have all built here, along with London Bay, Murray Homes, Nutter Custom Construction and Todd Johnston. Each brings a different design language, which is why no two streets feel the same.",
          image: "/photos/clubhouse-pool.jpg",
        },
        {
          heading: "Private Resort Amenities",
          text: "Residents share private, resort-style amenities set among the lakes and preserve. If a gated, lakefront estate without a golf membership is the goal, this is the first place I show.",
          image: "/photos/clubhouse-aerial.jpg",
        },
      ],
    },
  },
  {
    slug: "lakehouse-cove",
    name: "LakeHouse Cove",
    tagline: "Lakeside living next to Waterside Place",
    summary:
      "An intimate Waterside community wrapped around seven lakes with 20 miles of shoreline, trails and water-taxi access to Waterside Place. The HOA covers exterior landscaping for an easy lock-and-leave lifestyle.",
    tags: ["lakefront"],
    facts: ["7 lakes", "20 miles of shoreline", "Walk to Waterside Place"],
    image: "/communities/lakehouse-cove.jpg",
    legacySlugs: ["waterside-lakehouse-cove", "lakehouse-cove"],
    page: {
      intro: [
        "LakeHouse Cove at Waterside is a smaller lakefront community wrapped around seven lakes with about 20 miles of combined shoreline, connected by trails and a water taxi to Waterside Place.",
        "The HOA handles exterior landscaping, so you get a single-family home with a lock-and-leave lifestyle.",
      ],
      sections: [
        {
          heading: "A Real Downtown, No Car Needed",
          text: "Waterside Place is a 36-acre lakefront town center with a Sunday farmers market, live music on Wednesday nights, lakeside restaurants and boutique shopping. For many of my buyers, that walkability is what decides it.",
        },
        {
          heading: "The Homes",
          text: "Three well-known Southwest Florida builders designed the homes here, and many have lake or preserve views. I can tell you which streets back to open water and which face preserve before you tour.",
        },
      ],
    },
  },
  {
    slug: "wild-blue",
    name: "Wild Blue at Waterside",
    tagline: "Nature-first luxury among lakes and preserve",
    summary:
      "A 550-acre community of about 505 homes set among lakes, preserve and trails, anchored by a 30,000-square-foot resort-style clubhouse. Five luxury builders offer semi-custom and fully custom homes.",
    tags: ["lakefront", "new-construction"],
    facts: ["550 acres", "30,000 sq ft clubhouse", "5 luxury builders"],
    image: "/communities/wild-blue.jpg",
    legacySlugs: ["wild-blue"],
    page: {
      intro: [
        "Wild Blue at Waterside was designed around the land: about 505 homes on 550 acres of lakes, untouched preserve and winding trails, minutes from Waterside Place.",
        "It feels less like a subdivision and more like a private nature retreat, with a 30,000-square-foot clubhouse that rivals the best private clubs in Southwest Florida.",
      ],
      sections: [
        {
          heading: "Five Builders, One Standard",
          text: "Stock Luxury Homes is the primary builder, with semi-custom models. Lee Wetherington Homes, John Cannon Homes and AR Homes by Arthur Rutenberg build custom and semi-custom residences, and Anchor Builders offers the community's most exclusive, hyper-custom estates.",
        },
        {
          heading: "Building or Buying Resale?",
          text: "New construction in Wild Blue means choosing a builder, a homesite and a timeline. I help buyers compare those options against the resale homes that come up, so you are not paying a premium for the wrong lot.",
        },
      ],
    },
  },
  {
    slug: "esplanade-at-azario",
    name: "Esplanade at Azario",
    tagline: "Resort-style golf and wellness living",
    summary:
      "A gated Taylor Morrison community with an 18-hole championship course and full access to the Esplanade Golf & Country Club: pool, spa, fitness, dining and a lifestyle director.",
    tags: ["golf", "gated"],
    facts: ["18-hole championship course", "Taylor Morrison", "Lifestyle director"],
    image: "/communities/esplanade-at-azario.jpg",
    legacySlugs: ["esplanade-at-azario", "azario-at-esplanade"],
    page: {
      intro: [
        "Esplanade at Azario is a gated community where everyday life feels like a five-star vacation, with golf, wellness and an active social calendar at its center.",
        "Taylor Morrison builds the homes with its TM LiveWell design approach: air and water purification, open layouts and plenty of natural light.",
      ],
      sections: [
        {
          heading: "The Golf & Country Club",
          text: "An 18-hole championship course winds past lakes and preserve. Residents also enjoy the Esplanade Golf & Country Club's resort pool, spa, fitness center, restaurants, bar and sports courts, all programmed by a full-time lifestyle director.",
        },
      ],
    },
  },
  {
    slug: "star-farms",
    name: "Star Farms",
    tagline: "The Ranch's largest gated village",
    summary:
      "Opened in 2022, Star Farms spans 1,300 acres with four themed amenity campuses and homes that range from townhomes to million-dollar custom estates.",
    tags: ["gated", "new-construction"],
    facts: ["Opened 2022", "4 amenity campuses", "1,300 acres"],
    image: "/communities/star-farms.jpg",
    legacySlugs: ["star-farms"],
    page: {
      intro: [
        "Star Farms has grown into the largest village in Lakewood Ranch: a gated community planned for about 2,800 homes across 1,300 acres, built around the idea of resort ranch living.",
        "Every home is concrete block construction, and the range runs from townhomes to million-dollar custom estates.",
      ],
      sections: [
        {
          heading: "Four Resort Campuses",
          text: "The Resort Club is the social heart, with a staffed clubhouse, poolside restaurant, coffee shop and fitness center. Junction Place is built for families, Adventure Retreat serves active adults, and Cabana Corner offers a quieter setting. Every neighborhood connects to one of them.",
        },
      ],
    },
  },
  {
    slug: "lorraine-lakes",
    name: "Lorraine Lakes",
    tagline: "Gated resort living with lawn care included",
    summary:
      "A gated Lennar community with a resort pool, tiki bar and restaurant, sports courts and a full-time lifestyle director. HOA fees generally include lawn care, cable and internet.",
    tags: ["gated"],
    facts: ["Tiki bar and restaurant", "Lifestyle director", "Lawn care included"],
    image: "/communities/lorraine-lakes.jpg",
    legacySlugs: ["lorraine-lakes"],
    page: {
      intro: [
        "Lorraine Lakes is Lennar's resort-style gated community in northeastern Lakewood Ranch, with easy I-75 access via State Road 64.",
        "HOA fees generally include lawn care, cable and internet, which is a big part of its appeal.",
      ],
      sections: [
        {
          heading: "Something Going On Every Day",
          text: "The clubhouse has a resort pool with lap lanes, spa, fitness center and an on-site tiki bar and restaurant. Add tennis, pickleball, volleyball, basketball, bocce, a putting green, a splash pad and an arcade, all programmed by a full-time lifestyle director. Recent listings note a $500 annual food-and-beverage minimum.",
        },
      ],
    },
  },
  {
    slug: "mallory-park",
    name: "Mallory Park",
    tagline: "Mediterranean charm with front-porch living",
    summary:
      "A completed gated community of about 430 DiVosta homes built from 2016 to 2021, with Mediterranean and French-country styling, a resort pool and 36 acres of lakes and preserve.",
    tags: ["gated"],
    facts: ["About 430 homes", "DiVosta", "36 acres of lakes and preserve"],
    image: "/communities/mallory-park.jpg",
    legacySlugs: ["mallory-park"],
    page: {
      intro: [
        "Mallory Park is a completed gated community of about 430 DiVosta homes, built between 2016 and 2021 with Mediterranean and French-country architecture that stands apart from most of the Ranch.",
        "Every home has a front porch, by design, to encourage neighbors to actually meet each other.",
      ],
      sections: [
        {
          heading: "Amenities and Location",
          text: "Residents enjoy a resort-style pool with lap lanes, a clubhouse, fitness center, fire pit, pickleball and basketball, and walking trails through 36 acres of lakes and wetland preserve. There is a direct walking and biking path to B.D. Gullett Elementary.",
        },
      ],
    },
  },
  {
    slug: "the-isles",
    name: "The Isles",
    tagline: "Toll Brothers homes with West Indies style",
    summary:
      "A gated, maintenance-free Toll Brothers community built from 2019 to 2022, with West Indies-inspired architecture and resort-style amenities near University Parkway.",
    tags: ["gated"],
    facts: ["Toll Brothers", "Maintenance-free", "Near University Parkway"],
    image: "/communities/the-isles.jpg",
    legacySlugs: ["the-isles"],
    page: {
      intro: [
        "The Isles at Lakewood Ranch brings Toll Brothers' West Indies-inspired architecture to a gated, maintenance-free community minutes from University Parkway shopping and the Gulf beaches.",
        "It works equally well as a primary home or a seasonal retreat.",
      ],
      sections: [
        {
          heading: "Two Collections",
          text: "The Sanibel and Captiva collections each offer several floor plans, and original buyers personalized everything from flooring to outdoor living. So two homes on the same floor plan can feel very different, and it is worth comparing resales closely.",
        },
      ],
    },
  },
];
