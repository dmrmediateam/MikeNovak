/**
 * The "this visitor already gave us their details" flag.
 *
 * Two copies on purpose: the `ct_lead` cookie set by /api/lead (survives
 * Safari's 7-day purge of script-written storage) and a localStorage mirror
 * written by `useLeadSubmit` (survives a cookie the visitor clears). Either one
 * counts as captured.
 *
 * The names are the ones this site has always used, so a visitor who registered
 * before saved homes existed is still recognised. Read through here rather than
 * re-deriving the check: the listing gate and the heart buttons have to agree
 * about who has registered, and the last tracking gap on this site came from
 * two surfaces each holding their own copy of the same logic.
 */
export const LEAD_COOKIE = "dmr_lead";
export const LEAD_CAPTURED_STORAGE = "dmr_lead_captured";
export const LISTING_VIEWS_STORAGE = "dmr_listing_views";

/** Reads the cookie first: it is the copy that lasts. */
export function hasCapturedFlag(): boolean {
  if (typeof document === "undefined") return false;
  if (new RegExp(`(?:^|;\\s*)${LEAD_COOKIE}=`).test(document.cookie)) return true;
  try {
    return Boolean(window.localStorage.getItem(LEAD_CAPTURED_STORAGE));
  } catch {
    // Storage blocked (private mode, blocked site data): the cookie is the
    // only signal, and it already said no.
    return false;
  }
}

export function markCapturedLocally(): void {
  try {
    window.localStorage.setItem(LEAD_CAPTURED_STORAGE, new Date().toISOString());
  } catch {
    /* cookie already carries this; nothing to do */
  }
}
