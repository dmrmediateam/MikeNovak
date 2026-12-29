import { defineCliConfig } from 'sanity/cli'
import { DMR_CLIENT, SANITY_DATASET, SANITY_PROJECT_ID } from './sanity/dmr-client'

/**
 * `studioHost` is the hosted Studio address: https://<studioHost>.sanity.studio
 * Deploy with `npm run sanity:deploy` (pushing code does NOT update it).
 */
export default defineCliConfig({
  api: {
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
  },
  studioHost: DMR_CLIENT.studioHost,
  deployment: {
    // CLIENT: after the first `sanity deploy`, pin the appId it prints here
    // so later deploys never prompt for it.
    appId: 'u6nahrwit0cfc4437l1xqhie',
    // Auto-updates keep the hosted Studio on the latest Sanity without a
    // redeploy. Left off because the version check crashes the build on this
    // dependency set; turn it back on once that is fixed upstream.
    autoUpdates: false,
  },
})
