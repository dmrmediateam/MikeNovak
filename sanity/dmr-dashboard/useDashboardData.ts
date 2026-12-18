import { useCallback, useEffect, useState } from 'react'
import { useClient } from 'sanity'
import type { SyncResult } from './googleAdsSync'
import { LEAD_CHANNELS, type LeadChannel } from './channels'
import { startMonth, type ClientSettings, type LeadSourceTally, type MonthReport } from './math'
import { sampleMonths, sampleSettings } from './sampleData'

const QUERY = `{
  "settings": *[_id == "dmr-client-settings"][0],
  "months": *[_type == "dmrMonthlyReport" && defined(month)] | order(month asc)[0...24]{
    month, campaigns[]{name, subtitle, spend, leads, value}, spendOverride, leadsOverride, footnote
  },
  "leads": *[_type == "dmrLead" && defined(month)]{month, channel, paid, value}
}`

type LoggedLead = { month: string; channel?: string | null; paid?: boolean | null; value?: number | null }

/** From the saved settings, even while the report shows sample data. */
export type SyncInfo = { enabled: boolean; lastSync?: SyncResult }

type State = (
  | { status: 'loading' }
  | { status: 'ready'; settings: ClientSettings; months: MonthReport[]; isSample: boolean; sync: SyncInfo }
) & { reload: () => void }

/**
 * Reads the client's report settings + monthly reports from their own Sanity
 * dataset. Falls back to the sample report until real data exists.
 */
export function useDashboardData(): State {
  const client = useClient({ apiVersion: '2025-01-01' })
  const [state, setState] = useState<DistributiveOmit<State, 'reload'>>({ status: 'loading' })
  const [version, setVersion] = useState(0)
  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let alive = true
    client
      .fetch<{ settings: (Partial<ClientSettings> & RawSyncFields) | null; months: MonthReport[]; leads: LoggedLead[] }>(QUERY)
      .then(({ settings, months, leads }) => {
        if (!alive) return
        // Months before DMR took over are someone else's ads: never report them.
        const start = startMonth(settings?.dmrStartDate)
        months = withLoggedLeads((months ?? []).filter((m) => !start || m.month >= start), leads ?? [])
        const sync: SyncInfo = { enabled: settings?.dataSource === 'googleAds', lastSync: settings?.lastSync ?? undefined }
        const hasReal = Boolean(settings?.avgHomePrice && months?.length)
        setState(
          hasReal
            ? {
                status: 'ready',
                settings: { ...sampleSettings, ...stripNulls(settings!) },
                months: months.map((m) => ({ ...m, campaigns: m.campaigns ?? [] })),
                isSample: false,
                sync,
              }
            : { status: 'ready', settings: sampleSettings, months: sampleMonths, isSample: true, sync },
        )
      })
      .catch(() => {
        if (alive) setState({ status: 'ready', settings: sampleSettings, months: sampleMonths, isSample: true, sync: { enabled: false } })
      })
    return () => {
      alive = false
    }
  }, [client, version])

  return { ...state, reload }
}

/**
 * A month's lead total is the number of leads the site actually logged
 * (dmrLead) whenever there are any: Google Ads conversions only count leads
 * from ad clicks. Every logged lead counts, whatever channel it came from,
 * and is tallied by channel for Lead sources and the ROI math. Campaign rows
 * keep the Ads conversions, so the footnote says why the two differ. A
 * hand-entered leadsOverride still wins for the total.
 */
function withLoggedLeads(months: MonthReport[], leads: LoggedLead[]): MonthReport[] {
  const byMonth = new Map<string, Map<LeadChannel, LeadSourceTally>>()
  for (const lead of leads) {
    const key = lead.month.slice(0, 7)
    const channel = channelOf(lead)
    const tallies = byMonth.get(key) ?? new Map<LeadChannel, LeadSourceTally>()
    const t = tallies.get(channel) ?? { channel, leads: 0, valued: 0, value: 0 }
    t.leads += 1
    if (typeof lead.value === 'number' && Number.isFinite(lead.value)) {
      t.valued += 1
      t.value += lead.value
    }
    tallies.set(channel, t)
    byMonth.set(key, tallies)
  }
  return months.map((m) => {
    const tallies = byMonth.get(m.month.slice(0, 7))
    if (!tallies) return m
    const leadSources = Array.from(tallies.values()) // not spread: ES5 client repos
    const logged = leadSources.reduce((sum, t) => sum + t.leads, 0)
    if (m.leadsOverride != null) return { ...m, leadSources }
    const conversions = (m.campaigns ?? []).reduce((sum, c) => sum + (c.leads ?? 0), 0)
    return {
      ...m,
      leadsOverride: logged,
      leadSources,
      footnote: m.footnote ?? `Lead total is every lead the site received from every source (${logged}). Campaign rows show Google Ads conversions (${conversions}).`,
    }
  })
}

/** Leads logged before v1.4.0 (and sheet imports) have no channel: a Google Ads click id is all they carry. */
function channelOf(lead: LoggedLead): LeadChannel {
  if (lead.channel && (LEAD_CHANNELS as readonly string[]).includes(lead.channel)) return lead.channel as LeadChannel
  return lead.paid ? 'Google Ads' : 'Unknown'
}

type RawSyncFields = { dataSource?: string; lastSync?: SyncResult | null }
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

function stripNulls<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== null && v !== undefined)) as Partial<T>
}
