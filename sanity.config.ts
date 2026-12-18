import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { dmrDashboard, dmrSchemaTypes, dmrStructureItems, dmrTheme, DmrIcon } from './sanity/dmr-dashboard'
import { blogSchemaTypes } from './sanity/schemas/blog'
import { DMR_CLIENT, SANITY_DATASET, SANITY_PROJECT_ID } from './sanity/dmr-client'

/*
 * Two workspaces, one private dataset. Client values live in
 * sanity/dmr-client.ts.
 *
 *  - /dashboard — the DMR client dashboard (reporting, ad spend planner,
 *    lead activity). Listed first so it is the landing screen after
 *    sign-in; /client-portal links straight to it.
 *  - /content — the blog. Site copy stays in content/site.ts; Sanity holds
 *    only what the client edits on their own (posts) and what the site
 *    records (leads, visitors).
 */
export default defineConfig([
  {
    name: 'dashboard',
    title: `${DMR_CLIENT.name} · Dashboard`,
    basePath: '/dashboard',
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
    icon: DmrIcon,
    theme: dmrTheme,
    plugins: [
      dmrDashboard(),
      structureTool({
        structure: (S) => S.list().title('DMR Reports').items([...dmrStructureItems(S)]),
      }),
    ],
    schema: { types: [...dmrSchemaTypes] },
  },
  {
    name: 'content',
    title: `${DMR_CLIENT.name} · Blog`,
    basePath: '/content',
    projectId: SANITY_PROJECT_ID,
    dataset: SANITY_DATASET,
    icon: DmrIcon,
    theme: dmrTheme,
    plugins: [
      structureTool({
        structure: (S) =>
          S.list().title('Blog').items([S.documentTypeListItem('post').title('Blog Posts')]),
      }),
    ],
    schema: { types: [...blogSchemaTypes] },
  },
])
