import { isAdmin } from '../lib/engine/admin.js';
import { parseSlug } from '../lib/advisory.js';
import { requireEngagement, topFindings } from '../lib/store.js';

// The platform verifies the Mini App's init data first. Findings are evidence: admins only.
export default async function (input, ctx) {
  if (!(await isAdmin(ctx.initData.user.id))) throw new Error('Admins only');
  const slug = parseSlug(input?.engagement);
  await requireEngagement(slug);
  return { findings: await topFindings(slug, 25) };
}
