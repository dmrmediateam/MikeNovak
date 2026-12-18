/**
 * Where a lead came from, as one channel name.
 *
 * Shared by the site (lib/tracking/store.ts stamps it on each dmrLead) and the
 * dashboard (Lead sources), so a lead is classified the same way in both.
 * No imports: the site pulls this file in without the Sanity dependency.
 *
 * Order matters. A click id beats everything because it is the ad network
 * telling us the visit came from a paid click; UTM tags come next because a
 * person set them on purpose; the referrer is the weakest signal, so it only
 * decides what is left. Attribution is last touch: lib/attribution.ts keeps
 * the most recent click id.
 */

export const LEAD_CHANNELS = [
  'Google Ads',
  'Meta Ads',
  'Microsoft Ads',
  'Organic Search',
  'Social',
  'Email',
  'Referral',
  'Direct',
  'Unknown',
] as const

export type LeadChannel = (typeof LEAD_CHANNELS)[number]

export type ChannelSignals = {
  gclid?: string
  gbraid?: string
  wbraid?: string
  msclkid?: string
  fbclid?: string
  utmSource?: string
  utmMedium?: string
  referrer?: string
  /** The site's own host, so internal navigation never counts as a referral. */
  siteHost?: string
}

const PAID_MEDIUM = /^(cpc|ppc|paid|paidsearch|paid[_-]?social|paid[_-]?search|display|cpm|retargeting|ads?)$/i
const SEARCH_HOSTS = /(^|\.)(google|bing|yahoo|duckduckgo|ecosia|baidu|yandex|search\.brave|aol)\./i
const SOCIAL_HOSTS = /(^|\.)(facebook|fb|instagram|messenger|t\.co|twitter|x|linkedin|lnkd|youtube|tiktok|pinterest|reddit|nextdoor|threads)\./i
const SOCIAL_SOURCE = /facebook|fb|instagram|ig|meta|tiktok|linkedin|youtube|pinterest|nextdoor|twitter|threads/i

function host(url?: string): string {
  if (!url) return ''
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase()
  } catch {
    return ''
  }
}

export function leadChannel(s: ChannelSignals): LeadChannel {
  const source = (s.utmSource ?? '').trim().toLowerCase()
  const medium = (s.utmMedium ?? '').trim().toLowerCase()
  const paid = PAID_MEDIUM.test(medium)

  if (s.gclid || s.gbraid || s.wbraid) return 'Google Ads'
  if (s.msclkid) return 'Microsoft Ads'
  if (paid && /google|adwords/.test(source)) return 'Google Ads'
  if (paid && /bing|microsoft/.test(source)) return 'Microsoft Ads'
  if (paid && SOCIAL_SOURCE.test(source)) return 'Meta Ads'
  if (s.fbclid && paid) return 'Meta Ads'
  if (medium === 'email' || /newsletter|mailchimp|klaviyo|email/.test(source)) return 'Email'
  if (medium === 'organic' || medium === 'seo') return 'Organic Search'
  if (medium === 'social' || SOCIAL_SOURCE.test(source) || s.fbclid) return 'Social'

  const ref = host(s.referrer)
  const own = (s.siteHost ?? '').replace(/^www\./, '').toLowerCase()
  if (!ref || (own && (ref === own || ref.endsWith(`.${own}`)))) return source ? 'Referral' : 'Direct'
  if (SEARCH_HOSTS.test(`${ref}.`)) return 'Organic Search'
  if (SOCIAL_HOSTS.test(`${ref}.`)) return 'Social'
  return 'Referral'
}

/** Channels that cost ad money: their leads are what ad spend bought. */
export const PAID_CHANNELS: ReadonlySet<LeadChannel> = new Set<LeadChannel>(['Google Ads', 'Meta Ads', 'Microsoft Ads'])
