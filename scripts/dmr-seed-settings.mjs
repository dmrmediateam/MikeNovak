/**
 * Writes the client's DMR dashboard settings into Sanity (SOP Step 5).
 *
 *   node scripts/dmr-seed-settings.mjs
 *
 * Reads NEXT_PUBLIC_SANITY_PROJECT_ID / SANITY_API_TOKEN from .env.local.
 * Safe to re-run: it replaces the single `dmr-client-settings` document, which
 * is the id the dashboard queries for.
 *
 * Monthly numbers are NOT seeded here. Those are real reported figures and
 * belong in the Studio (DMR Reports → Monthly Reports) or, later, the Google
 * Ads sync. The dashboard shows sample data until at least one month exists.
 */
import { createClient } from '@sanity/client'
import { readFileSync } from 'node:fs'

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line.trim() && !line.trim().startsWith('#') && line.includes('='))
    .map((line) => {
      const i = line.indexOf('=')
      return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
    }),
)

if (!env.SANITY_API_TOKEN) {
  console.error('SANITY_API_TOKEN is missing from .env.local')
  process.exit(1)
}

const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  apiVersion: '2025-01-01',
  token: env.SANITY_API_TOKEN,
  useCdn: false,
})

/*
 * FILL THIS IN PER CLIENT, and leave a note of where each value came from so
 * the next person can check rather than trust. Sources that actually work:
 *  - ClickUp → Active Clients → <Client> (budget, market, price band, phone)
 *  - the client's latest monthly PDF (average home price + its Redfin source)
 *  - DMR defaults from the SOP for the ROI constants and playbook links
 *
 * Anything you cannot source, leave out. A blank field in the Studio is fine;
 * a guessed one prints fiction on a client-facing report.
 */
const settings = {
  _id: 'dmr-client-settings',
  _type: 'dmrClientSettings',
  clientName: 'Mike Novak', // CLIENT (content/site.ts brand.name)
  market: 'Lakewood Ranch, FL', // CLIENT (content/site.ts landing.serviceArea)
  websiteLabel: 'mike-novak.vercel.app', // CLIENT: switch to the production domain at launch
  // CLIENT: first month DMR ran the ads (YYYY-MM-01). Earlier months stay out
  // of the report and the Google Ads sync, since those ads weren't ours.
  dmrStartDate: '2026-01-01',

  /*
   * The whole report is a deliberately low estimate. When the client gives a
   * range, take the bottom of it, not the midpoint: halving this number halves
   * every ROI figure on a client-facing page, and being conservative is the
   * promise the dashboard makes.
   */
  /*
   * CLIENT: from the latest monthly PDF (Redfin median sale price). Leave it
   * at 0 until you have a real figure: the dashboard keeps its "Sample data"
   * badge until a real price and a real month exist, which is what stops a
   * client being shown invented performance.
   */
  avgHomePrice: 0,
  priceSource: '',

  commissionRate: 0.03,
  agentSplit: 0.9,
  closeRate: 0.01,
  monthlyFee: 650,
  industryCpl: 103,
  spendElasticity: 0.7,

  sprintSopUrl: 'https://app.clickup.com/9011606292/docs/8cj4crm-10651/8cj4crm-14651',
  scriptsUrl:
    'https://docs.google.com/document/d/1SJhk_ixJmNExBfiiqW3vp_WklqjCE6RoV4gTqvWXoTc/edit',
  propertyScriptUrl:
    'https://docs.google.com/document/d/1B7wn3HdhZiOb_LgaZSE_DKZKxD5NVU1L-xYSamg2CO8/edit',

  // CLIENT: once the account is live, switch to 'googleAds' and set the
  // 10-digit id; the dashboard's Sync button and the daily cron do the rest.
  dataSource: 'manual',
  // googleAdsCustomerId: '1234567890',
}

await client.createOrReplace(settings)

const saved = await client.fetch(
  '*[_id == "dmr-client-settings"][0]{clientName, market, websiteLabel, avgHomePrice, priceSource, monthlyFee, closeRate, commissionRate, agentSplit, industryCpl}',
)
const months = await client.fetch('count(*[_type == "dmrMonthlyReport"])')

console.log('Report settings saved:\n', JSON.stringify(saved, null, 1))
console.log(`\nMonthly reports in the dataset: ${months}`)
if (months === 0) {
  console.log('The dashboard will show the "Sample data" badge until one is added.')
}
