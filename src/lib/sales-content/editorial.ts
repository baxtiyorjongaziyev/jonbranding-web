import { textFields, type PublicEdits } from '../website-copy';
import type { PriceList } from './catalog';

export type CatalogRelease = {
  prices?: PriceList;
  copy?: Record<string, PublicEdits>;
};

// CRM identifiers, technical fields, client quotes, currency and fulfillment
// terms do not belong in a free text editor. Numeric rates have dedicated fields.
const serviceSummary = new Set(['cta', 'lead', 'audience', 'deliverables', 'benefit', 'note']);
const salesSections = new Set(['whyUs', 'jobs', 'processSteps', 'priceFactors', 'guarantees', 'faqs']);
const headings = new Set(['hero', 'eyebrows', 'services', 'cta', 'jobs', 'packages', 'factors', 'trust', 'faq', 'difference']);
const landingSections = new Set(['hero', 'problem', 'whatIs', 'deliverables', 'audience', 'process', 'guarantees', 'faqs', 'finalCta']);

function salesPath(key: string) {
  const [root, field, groupKey, , itemKey] = key.split('.');
  if (root === 'ui') return headings.has(field);
  if (root === 'packages') return ['audience', 'features', 'badge'].includes(groupKey);
  if (root !== 'serviceGroups') return salesSections.has(root);
  return groupKey === 'intro' || groupKey === 'title' || (groupKey === 'items' && serviceSummary.has(itemKey));
}

function landingPath(key: string) {
  const [root, field, name] = key.split('.');
  if (root === 'proof') return field === 'title' || field === 'lead';
  if (root === 'related') return name === 'title' || name === 'desc';
  return landingSections.has(root);
}

export const containsPrice = (value: string) =>
  /\d{5}|\d[ ,.\u00a0]\d{3}\b|\d\s*(?:mln|million|миллион|млн|万)/iu.test(value) ||
  /\{(?:price|rate|logoShort|strategyShort)[:}]/iu.test(value);

export function catalogFields(section: string, source: unknown) {
  const allowed = section === 'sales' ? salesPath : landingPath;
  return new Map([...textFields(source)].filter(([key, value]) =>
    allowed(key) && !containsPrice(value)));
}
