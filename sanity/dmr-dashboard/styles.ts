/**
 * Only the pieces @sanity/ui doesn't draw: pane geometry, the rigid tile grid, tables,
 * chart marks and DMR's display numbers. Colors come from Sanity UI's --card-* variables,
 * so light/dark follow the Studio. Everything is scoped under .dmr-tool.
 */
export const dashboardCss = /* css */ `
.dmr-tool { height: 100%; min-height: 0; font-variant-numeric: tabular-nums; }
.dmr-tool *, .dmr-tool *::before, .dmr-tool *::after { box-sizing: border-box; }
.dmr-min0 { min-width: 0; }

/* panes */
.dmr-content-pane { min-width: 0; height: 100%; }
.dmr-pane-header { height: 49px; flex: none; }
.dmr-content-scroll { overflow-y: auto; min-height: 0; }

/* Ink sidebar. Plain markup with its own colours, so it stays ink in both Studio schemes.
   The --card-* overrides let shared pieces (the wordmark, count pills) follow along. */
.dmr-side {
  --card-bg-color: #0f0f0f; --card-fg-color: #fafaf9;
  --card-muted-fg-color: rgba(250, 250, 249, 0.62); --card-border-color: rgba(250, 250, 249, 0.12);
  width: 248px; flex: none; height: 100%; min-height: 0; display: flex; flex-direction: column;
  background: #0f0f0f; color: #fafaf9; font-family: Inter, -apple-system, 'Segoe UI', system-ui, sans-serif; font-size: 13px; line-height: 1.3;
  border-right: 1px solid var(--card-border-color);
}
.dmr-side-head { flex: none; display: grid; gap: 6px; padding: 14px 12px 12px; border-bottom: 1px solid var(--card-border-color); }
.dmr-side-client { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dmr-side-name { flex: 1; min-width: 0; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmr-side-badge { flex: none; padding: 2px 7px; border-radius: 999px; background: rgba(250, 250, 249, 0.14); font-size: 11px; font-weight: 500; }
.dmr-side-market { font-size: 12px; color: var(--card-muted-fg-color); }
.dmr-side-month {
  width: 100%; margin-top: 6px; padding: 8px 30px 8px 10px; border: 1px solid rgba(250, 250, 249, 0.22); border-radius: 3px;
  -webkit-appearance: none; appearance: none; font: inherit; color: #fafaf9; cursor: pointer;
  background: transparent url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23fafaf9' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right 10px center;
}
.dmr-side-month:hover { border-color: rgba(250, 250, 249, 0.5); }
.dmr-side-month option { color: #0f0f0f; background: #fafaf9; }
.dmr-side-nav { flex: 1; min-height: 0; overflow-y: auto; padding: 2px 8px 12px; }
.dmr-side-label { padding: 14px 8px 6px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--card-muted-fg-color); }
.dmr-side-item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px; border: 0; border-radius: 3px; background: transparent; color: #fafaf9; font: inherit; font-weight: 500; text-align: left; cursor: pointer; }
.dmr-side-item:hover { background: rgba(250, 250, 249, 0.08); }
.dmr-side-item[aria-current='page'] { background: #fafaf9; color: #0f0f0f; }
.dmr-side-icon { flex: none; display: inline-flex; font-size: 17px; opacity: 0.8; }
.dmr-side-title { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmr-side-count { flex: none; min-width: 22px; padding: 1px 7px; border-radius: 999px; background: rgba(250, 250, 249, 0.14); font-size: 11px; font-weight: 600; text-align: center; }
.dmr-side-item[aria-current='page'] .dmr-side-count { background: rgba(15, 15, 15, 0.1); }
.dmr-side-actions { flex: none; display: grid; gap: 8px; padding: 12px; border-top: 1px solid var(--card-border-color); }
.dmr-side-sync { font-size: 11px; color: var(--card-muted-fg-color); text-align: center; }
.dmr-side-foot { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 12px; border-top: 1px solid var(--card-border-color); }
.dmr-side-foot-text { flex: 1; font-size: 11px; color: var(--card-muted-fg-color); }
.dmr-side-foot-link { display: inline-flex; font-size: 17px; color: var(--card-muted-fg-color); }
.dmr-side-foot-link:hover { color: #fafaf9; }

/* buttons that sit on ink (sidebar, Contact panel) */
.dmr-ink-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 8px 12px; border: 1px solid rgba(250, 250, 249, 0.22); border-radius: 3px; background: transparent; color: #fafaf9; font-family: Inter, -apple-system, 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 500; line-height: 1.3; text-decoration: none; cursor: pointer; }
.dmr-ink-btn svg { font-size: 17px; flex: none; }
.dmr-ink-btn:hover { border-color: rgba(250, 250, 249, 0.5); }
.dmr-ink-btn.is-solid { background: #fafaf9; border-color: #fafaf9; color: #0f0f0f; }
.dmr-ink-btn.is-solid:hover { background: #ffffff; border-color: #ffffff; }
.dmr-ink-btn:disabled { opacity: 0.6; cursor: default; }
.dmr-side-item:focus-visible, .dmr-side-month:focus-visible, .dmr-ink-btn:focus-visible, .dmr-side-foot-link:focus-visible, .dmr-lead:focus-visible { outline: 2px solid #3c88c0; outline-offset: 2px; }
.dmr-main { min-height: 0; }
.dmr-version { flex: none; }
.dmr-header-sub { color: var(--card-muted-fg-color); font-weight: 400; }
.dmr-wordmark { font-family: 'Instrument Serif', Georgia, serif; font-size: 20px; line-height: 1; letter-spacing: -0.02em; color: var(--card-fg-color); }

.dmr-item-media { width: 33px; height: 33px; flex: none; }

/* rigid tile grid: tiles share 1px hairlines, no gaps, no floating cards */
.dmr-tiles { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px; background: var(--card-border-color); border: 1px solid var(--card-border-color); border-radius: 3px; overflow: hidden; }
.dmr-tiles-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.dmr-tiles-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.dmr-tiles-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.dmr-tiles-5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
.dmr-tile { min-width: 0; border-radius: 0 !important; }
.dmr-tiles .dmr-tile-hero {
  --card-bg-color: #0f0f0f !important;
  --card-fg-color: #fafaf9 !important;
  --card-muted-fg-color: rgba(250, 250, 249, 0.62) !important;
  background: #0f0f0f !important;
}
.dmr-row-link { text-decoration: none; }

/* DMR display numbers */
.dmr-num { display: block; font-family: 'Instrument Serif', Georgia, serif; font-weight: 400; font-size: 40px; line-height: 1; letter-spacing: -0.01em; color: var(--card-fg-color); }
.dmr-num-sm { font-size: 28px; }
.dmr-contact-email { font-family: 'Instrument Serif', Georgia, serif; font-size: clamp(28px, 3vw, 40px); line-height: 1.1; color: var(--card-fg-color); text-decoration: none; word-break: break-word; }
.dmr-contact-email:hover { text-decoration: underline; text-underline-offset: 5px; text-decoration-thickness: 1px; }
.dmr-step-n { width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; background: var(--card-fg-color); color: var(--card-bg-color); font-size: 12px; font-weight: 600; }

/* tables */
.dmr-table { width: 100%; border-collapse: collapse; font-size: 13px; color: var(--card-fg-color); }
.dmr-table th { text-align: right; font-size: 12px; font-weight: 500; color: var(--card-muted-fg-color); padding: 10px 16px; border-bottom: 1px solid var(--card-border-color); white-space: nowrap; }
.dmr-table td { text-align: right; padding: 12px 16px; border-bottom: 1px solid var(--card-border-color); white-space: nowrap; }
.dmr-table th:first-child, .dmr-table td:first-child { text-align: left; }
.dmr-table td:first-child { white-space: normal; }
.dmr-table tbody tr:last-child td { border-bottom: 0; }
.dmr-table tfoot td { font-weight: 600; border-top: 1px solid var(--card-border-color); border-bottom: 0; }
.dmr-share { display: inline-flex; align-items: center; gap: 10px; justify-content: flex-end; }
.dmr-share-bar { width: 96px; height: 6px; border-radius: 3px; background: var(--card-border-color); overflow: hidden; }
.dmr-share-bar span { display: block; height: 100%; background: #3c88c0; }
.dmr-share-num { min-width: 36px; text-align: right; color: var(--card-muted-fg-color); }
.dmr-table-scroll { overflow-x: auto; }

/* two periods in one table (Lead sources): a labelled column group each, split by a hairline */
.dmr-table-2up .dmr-th-group th { padding-bottom: 2px; border-bottom: 0; text-align: center; font-weight: 600; color: var(--card-fg-color); }
.dmr-table-2up thead tr + tr th { padding-top: 6px; }
.dmr-table-2up .dmr-col-split { border-left: 1px solid var(--card-border-color); }
.dmr-table-2up .dmr-share-bar { width: 64px; }

/* Month by month: one small bar chart per metric, last bar is the month being viewed */
.dmr-trend { display: flex; align-items: flex-end; gap: 3px; height: 44px; }
.dmr-trend span { flex: 1; min-width: 2px; max-width: 28px; border-radius: 2px 2px 0 0; background: #3c88c0; opacity: 0.3; }
.dmr-trend span.is-current { opacity: 1; }

/* ROI math: the statement on the left, the glossary beside it */
.dmr-roi { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; align-items: start; }
.dmr-tile-hero .dmr-step-n { background: #fafaf9; color: #0f0f0f; }

/* Contact: topics, with the address on ink beside them */
.dmr-contact { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 16px; align-items: stretch; }
.dmr-contact > .dmr-tiles { align-content: stretch; }

/* Lead activity: people on the left, the picked person's homes on the right */
.dmr-leads { grid-template-columns: 340px minmax(0, 1fr); gap: 0; background: var(--card-bg-color); align-items: start; }
.dmr-leads-list { max-height: 780px; overflow-y: auto; border-right: 1px solid var(--card-border-color); align-self: stretch; }
.dmr-leads-detail { min-width: 0; }
.dmr-leads-head { display: grid; gap: 8px; padding: 14px 14px 12px; border-bottom: 1px solid var(--card-border-color); }
.dmr-leads-group + .dmr-leads-group .dmr-leads-head { border-top: 1px solid var(--card-border-color); }
.dmr-lead { width: 100%; display: grid; gap: 5px; padding: 11px 14px; border: 0; border-bottom: 1px solid var(--card-border-color); border-left: 3px solid transparent; background: transparent; color: var(--card-fg-color); font-family: Inter, -apple-system, 'Segoe UI', system-ui, sans-serif; font-size: 13px; line-height: 1.3; text-align: left; cursor: pointer; }
.dmr-leads-group:last-child .dmr-lead:last-child { border-bottom: 0; }
.dmr-lead:hover { background: color-mix(in srgb, var(--card-fg-color) 4%, transparent); }
.dmr-lead[aria-current='true'] { border-left-color: var(--card-fg-color); background: color-mix(in srgb, var(--card-fg-color) 6%, transparent); }
.dmr-lead-top { display: flex; align-items: baseline; gap: 8px; }
.dmr-lead-name { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmr-lead-date, .dmr-lead-contact, .dmr-lead-stats { font-size: 12px; color: var(--card-muted-fg-color); }
.dmr-lead-date { flex: none; }
.dmr-lead-contact { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmr-lead-stats { display: flex; gap: 14px; }
.dmr-lead-stats span { display: inline-flex; align-items: center; gap: 4px; }
.dmr-lead-stats svg { font-size: 15px; }

/* ROI math */
.dmr-math { margin: 0; font-size: 13px; }
.dmr-math > div { display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid var(--card-border-color); }
.dmr-math > div:last-child { border-bottom: 0; }
.dmr-math dt { color: var(--card-muted-fg-color); }
.dmr-math dd { margin: 0; color: var(--card-fg-color); white-space: nowrap; }
.dmr-math-total { align-items: baseline; }
.dmr-math-total dt { color: var(--card-fg-color); font-weight: 600; }
.dmr-math-total dd { font-family: 'Instrument Serif', Georgia, serif; font-size: 28px; line-height: 1; }
.dmr-faq { padding: 0 16px 4px; }
.dmr-faq details { border-top: 1px solid var(--card-border-color); }
.dmr-faq summary { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 0; cursor: pointer; list-style: none; }
.dmr-faq summary::-webkit-details-marker { display: none; }
.dmr-chev { color: var(--card-muted-fg-color); display: inline-flex; transition: transform .15s ease; }
.dmr-faq details[open] .dmr-chev { transform: rotate(90deg); }

/* chart (single series, DMR blue) */
.dmr-chart { position: relative; }
.dmr-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
.dmr-grid { stroke: var(--card-border-color); stroke-width: 1; }
.dmr-baseline { stroke: var(--card-muted-fg-color); stroke-opacity: .5; stroke-width: 1; }
.dmr-line { fill: none; stroke: #3c88c0; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.dmr-area-stop { stop-color: #3c88c0; }
.dmr-dot { fill: #3c88c0; stroke: var(--card-bg-color); stroke-width: 2; }
.dmr-crosshair { stroke: var(--card-muted-fg-color); stroke-dasharray: 3 3; stroke-width: 1; }
.dmr-tick { font-size: 11px; fill: var(--card-muted-fg-color); }
.dmr-tooltip { position: absolute; transform: translate(-50%, calc(-100% - 14px)); display: grid; gap: 2px; padding: 8px 12px; border-radius: 4px; background: #0f0f0f; color: #fafaf9; pointer-events: none; white-space: nowrap; box-shadow: 0 6px 20px rgba(0,0,0,.18); font-size: 12px; }
.dmr-tooltip-k { opacity: .7; font-size: 11px; }
.dmr-tooltip-v { font-family: 'Instrument Serif', Georgia, serif; font-size: 22px; line-height: 1.1; }

/* ad spend planner */
.dmr-tiles-planner { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.dmr-guide-icon { font-size: 25px; line-height: 0; display: block; }

/* DMR budget dial */
.dmr-knob-tile { background: radial-gradient(120% 90% at 50% 0%, color-mix(in srgb, #3c88c0 7%, var(--card-bg-color)) 0%, var(--card-bg-color) 60%) !important; }
.dmr-knob2 { display: flex; justify-content: center; }
.dmr-knob2 svg { width: 100%; max-width: 460px; height: auto; touch-action: none; user-select: none; cursor: grab; outline: none; overflow: visible; }
.dmr-knob2.is-dragging svg { cursor: grabbing; }
.dmr-knob2 svg:focus-visible .dmr-k-handle { stroke-width: 6; }
.dmr-k-tick { stroke: var(--card-muted-fg-color); stroke-opacity: .45; stroke-width: 1.25; }
.dmr-k-tick.is-major { stroke-opacity: .9; stroke-width: 2; }
.dmr-k-scale { font-size: 12px; font-weight: 500; fill: var(--card-muted-fg-color); font-variant-numeric: tabular-nums; }
.dmr-k-track { fill: none; stroke: var(--card-border-color); stroke-width: 14; stroke-linecap: round; }
.dmr-k-zone { fill: none; stroke-width: 14; stroke-linecap: butt; }
.dmr-k-zone.is-positive { stroke: #3c88c0; stroke-opacity: .22; }
.dmr-k-zone.is-caution { stroke: #d9a23a; stroke-opacity: .18; }
.dmr-k-zone.is-critical { stroke: #c24141; stroke-opacity: .22; }
.dmr-k-value { fill: none; stroke-width: 14; stroke-linecap: round; transition: d .12s ease; }
.dmr-k-reclabel { font-size: 10px; font-weight: 600; letter-spacing: .18em; fill: #3c88c0; }
.dmr-k-today-line { stroke: var(--card-fg-color); stroke-width: 2; }
.dmr-k-today-pill { fill: var(--card-fg-color); }
.dmr-k-today-text { font-size: 9.5px; font-weight: 700; letter-spacing: .14em; fill: var(--card-bg-color); }
.dmr-k-knurl { stroke: #ffffff; stroke-opacity: .09; stroke-width: 1.5; }
.dmr-k-face { fill: none; stroke: #ffffff; stroke-opacity: .06; stroke-width: 1; }
.dmr-k-rotor { transition: transform .12s ease; }
.dmr-knob2.is-dragging .dmr-k-rotor, .dmr-knob2.is-dragging .dmr-k-value { transition: none; }
.dmr-k-eyebrow { font-size: 10.5px; font-weight: 600; letter-spacing: .2em; fill: #fafaf9; fill-opacity: .55; }
.dmr-k-value-text { font-family: 'Instrument Serif', Georgia, serif; font-size: 60px; fill: #fafaf9; letter-spacing: -0.01em; }
.dmr-k-per { font-size: 12px; fill: #fafaf9; fill-opacity: .55; }
.dmr-k-mark { font-family: 'Instrument Serif', Georgia, serif; font-size: 15px; letter-spacing: .04em; fill: #fafaf9; fill-opacity: .35; }
.dmr-k-handle { fill: #ffffff; stroke-width: 4; filter: drop-shadow(0 2px 5px rgba(0,0,0,.25)); transition: r .15s ease; }
.dmr-knob2.is-dragging .dmr-k-handle { r: 17; }

/* status chip under the dial */
.dmr-k-status { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; margin: 0 auto; padding: 8px 14px; border-radius: 999px; font-size: 13px; color: var(--card-fg-color); background: var(--card-border-color); max-width: 100%; }
.dmr-k-status strong { font-weight: 600; }
.dmr-k-status-delta { color: var(--card-muted-fg-color); font-variant-numeric: tabular-nums; }
.dmr-k-status-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--card-muted-fg-color); }
.dmr-k-status.is-positive { background: color-mix(in srgb, #3c88c0 14%, var(--card-bg-color)); }
.dmr-k-status.is-positive .dmr-k-status-dot { background: #3c88c0; }
.dmr-k-status.is-caution { background: color-mix(in srgb, #d9a23a 18%, var(--card-bg-color)); }
.dmr-k-status.is-caution .dmr-k-status-dot { background: #d9a23a; }
.dmr-k-status.is-critical { background: color-mix(in srgb, #c24141 16%, var(--card-bg-color)); }
.dmr-k-status.is-critical .dmr-k-status-dot { background: #c24141; }

/* custom stepper + segmented presets */
.dmr-k-controls { display: flex; align-items: center; justify-content: center; gap: 10px; }
.dmr-k-step { width: 40px; height: 40px; flex: none; border-radius: 50%; border: 1px solid var(--card-border-color); background: var(--card-bg-color); color: var(--card-fg-color); font-size: 20px; line-height: 1; cursor: pointer; transition: background .15s ease, border-color .15s ease; }
.dmr-k-step:hover { border-color: var(--card-fg-color); }
.dmr-k-seg { display: inline-flex; padding: 3px; border-radius: 999px; background: var(--card-border-color); gap: 2px; }
.dmr-k-seg button { border: 0; background: transparent; color: var(--card-muted-fg-color); font-family: inherit; font-weight: 500; font-size: 13px; padding: 8px 14px; border-radius: 999px; cursor: pointer; font-variant-numeric: tabular-nums; }
.dmr-k-seg button:hover { color: var(--card-fg-color); }
.dmr-k-seg button[aria-pressed='true'] { background: #0f0f0f; color: #fafaf9; box-shadow: 0 1px 3px rgba(0,0,0,.2); }
.dmr-k-step:focus-visible, .dmr-k-seg button:focus-visible { outline: 2px solid #3c88c0; outline-offset: 2px; }

.dmr-num-accent { color: #3c88c0; }
.dmr-up { color: #2f8a5f !important; }
.dmr-down { color: #c24141 !important; }
.dmr-warn { color: #b7791f !important; }
.dmr-muted { color: var(--card-muted-fg-color); }
.dmr-up [data-ui='Text'], .dmr-warn [data-ui='Text'] { color: inherit; }

/* AI follow-up */
.dmr-ai-media { width: 44px; height: 44px; }
.dmr-tile-ai { position: relative; overflow: visible; }
.dmr-tiles:has(.dmr-tile-ai) { overflow: visible; }
.dmr-pop {
  position: absolute; right: 16px; top: -18px; z-index: 2;
  display: inline-flex; align-items: center; gap: 8px;
  padding: 8px 8px 8px 12px; border-radius: 999px;
  background: #0f0f0f; color: #fafaf9; font-size: 13px; line-height: 1.2;
  box-shadow: 0 8px 24px rgba(0, 0, 0, .22);
  animation: dmr-pop-in .45s cubic-bezier(.34, 1.56, .64, 1) both;
}
.dmr-pop::after { content: ''; position: absolute; right: 40px; bottom: -6px; width: 12px; height: 12px; background: #0f0f0f; transform: rotate(45deg); border-radius: 2px; }
.dmr-pop strong { color: #7fb8e0; font-weight: 700; }
.dmr-pop-icon { display: inline-flex; font-size: 17px; color: #7fb8e0; }
.dmr-pop-close { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border: 0; border-radius: 50%; background: rgba(250, 250, 249, .12); color: #fafaf9; cursor: pointer; font-size: 15px; padding: 0; }
.dmr-pop-close:hover { background: rgba(250, 250, 249, .24); }
@keyframes dmr-pop-in { from { opacity: 0; transform: translateY(8px) scale(.85); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .dmr-pop { animation: none; } }
@media (max-width: 800px) {
  .dmr-pop { position: relative; top: 0; right: 0; display: flex; margin-bottom: 14px; border-radius: 12px; }
  .dmr-pop > span:nth-child(2) { flex: 1; }
  .dmr-pop::after { display: none; }
}

@media (max-width: 1100px) {
  .dmr-tiles-planner { grid-template-columns: minmax(0, 1fr); }
  .dmr-tiles-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  /* five tiles as 3 + 2: the last one takes the spare cell so no empty tile shows */
  .dmr-tiles-5 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .dmr-tiles-5 > :last-child { grid-column: span 2; }
  .dmr-roi, .dmr-contact { grid-template-columns: minmax(0, 1fr); }
  .dmr-leads { grid-template-columns: 280px minmax(0, 1fr); }
}
@media (max-width: 800px) {
  /* The sidebar becomes an ink block on top: client and month, the two actions, then the
     nine sections as one sideways-scrolling strip with a divider between groups. */
  .dmr-tool { flex-direction: column !important; }
  .dmr-side { width: 100%; height: auto; border-right: 0; }
  .dmr-side-head { grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 12px; padding: 12px; border-bottom: 0; }
  .dmr-side-month { grid-column: 2; grid-row: 1 / span 2; width: auto; margin-top: 0; }
  .dmr-side-actions { order: 2; grid-template-columns: 1fr 1fr; padding: 0 12px 10px; border-top: 0; }
  .dmr-side-actions > :only-child, .dmr-side-sync { grid-column: 1 / -1; }
  .dmr-side-nav { order: 3; flex: none; display: flex; gap: 4px; overflow-x: auto; overflow-y: hidden; padding: 6px 8px; border-top: 1px solid var(--card-border-color); }
  .dmr-side-group { flex: none; display: flex; gap: 4px; }
  .dmr-side-group + .dmr-side-group { margin-left: 4px; padding-left: 8px; border-left: 1px solid var(--card-border-color); }
  .dmr-side-label, .dmr-side-foot { display: none; }
  .dmr-side-item { width: auto; flex: none; }
  .dmr-content-pane { height: auto; flex: 1; }
  .dmr-tiles-2, .dmr-tiles-3 { grid-template-columns: minmax(0, 1fr); }
  .dmr-tiles-3.dmr-tiles-fixed { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .dmr-tiles-5 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .dmr-leads { grid-template-columns: minmax(0, 1fr); }
  .dmr-leads-list { max-height: 360px; border-right: 0; border-bottom: 1px solid var(--card-border-color); }
  .dmr-leads-detail { scroll-margin-top: 8px; }
  .dmr-table-2up .dmr-share-bar { display: none; }
  .dmr-hide-sm { display: none; }
}
@media (max-width: 520px) {
  .dmr-k-controls { gap: 6px; }
  .dmr-k-step { width: 34px; height: 34px; font-size: 18px; }
  .dmr-k-seg button { padding: 7px 9px; font-size: 12.5px; }
  .dmr-tiles-4 { grid-template-columns: minmax(0, 1fr); }
  .dmr-header-sub { display: none; }
}

/* Lead activity: rows are one grid, so addresses, prices and times line up
   down the panel. The whole row is the link - no underline running the full
   width of the pane, and no ragged "Open" column chasing the right edge. */
.dmr-acts {
  display: grid;
  gap: 1px;
  background: var(--card-border-color);
  border: 1px solid var(--card-border-color);
  border-radius: 3px;
  overflow: hidden;
}
.dmr-act {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 100px 136px 18px;
  align-items: center;
  column-gap: 16px;
  padding: 11px 14px;
  background: var(--card-bg-color);
  color: var(--card-fg-color);
  font-size: 13px;
  text-decoration: none;
}
/* matching trailing column, so a search timestamp sits on the same
   vertical as a listing one */
.dmr-act-search { grid-template-columns: minmax(0, 1fr) 136px 18px; }
a.dmr-act { cursor: pointer; }
a.dmr-act:hover { background: var(--card-border-color); }
a.dmr-act:hover .dmr-act-addr { text-decoration: underline; text-underline-offset: 3px; }
.dmr-act-main { min-width: 0; display: grid; gap: 3px; }
.dmr-act-addr { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.dmr-act-meta { font-size: 12px; color: var(--card-muted-fg-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dmr-act-rep {
  margin-left: 8px;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--card-border-color);
  color: var(--card-fg-color);
  font-size: 11px;
}
.dmr-act-price { text-align: right; white-space: nowrap; }
.dmr-act-when { text-align: right; white-space: nowrap; font-size: 12px; color: var(--card-muted-fg-color); }
.dmr-act-go { display: inline-flex; font-size: 18px; color: var(--card-muted-fg-color); opacity: 0; }
a.dmr-act:hover .dmr-act-go { opacity: 1; }

/* section headings above each group */
.dmr-act-label { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--card-muted-fg-color); }
.dmr-act-count {
  display: inline-grid; place-items: center; min-width: 20px; height: 18px;
  padding: 0 6px; border-radius: 999px;
  background: var(--card-border-color); color: var(--card-fg-color);
  font-size: 11px; font-weight: 500;
}
.dmr-act-note { font-size: 11px; color: var(--card-muted-fg-color); }

@media (max-width: 800px) {
  .dmr-act, .dmr-act-search { grid-template-columns: minmax(0, 1fr) auto; row-gap: 2px; }
  .dmr-act-price, .dmr-act-when { grid-column: 2; }
  .dmr-act-go { display: none; }
}

`
