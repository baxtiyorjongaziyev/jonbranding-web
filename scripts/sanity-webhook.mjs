// Operate on this single hook only. Never print webhook records, headers, errors or response bodies.
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const config = JSON.parse(readFileSync(new URL('../docs/sanity-webhook.template.json', import.meta.url), 'utf8'));
const api = 'https://h6ymmj0v.api.sanity.io/v2025-02-19';
const hooks = api + '/hooks/projects/h6ymmj0v';
const target = 'https://jonbranding.uz/api/revalidate';
const destinations = new Set([target, 'https://www.jonbranding.uz/api/revalidate',
  'https://jonbranding-web.baxtiyorjongaziyev.workers.dev/api/revalidate']);

class SafeError extends Error {}
const requireOk = (condition, message) => { if (!condition) throw new SafeError(message); };

function matchesTarget(hook) {
  const url = new URL(hook.url);
  return [null, undefined, '*', 'production'].includes(hook.dataset) &&
    destinations.has(url.origin + url.pathname.replace(/\/$/, ''));
}

function matchesRule(hook) {
  return hook.type === 'document' && hook.dataset === 'production' && hook.httpMethod === 'POST'
    && hook.apiVersion === config.apiVersion && !hook.includeDrafts && !hook.includeAllVersions
    && hook.rule?.filter === config.rule.filter && hook.rule.projection === config.rule.projection
    && [...hook.rule.on].sort().join() === 'create,delete,update';
}

export async function manageWebhook(mode, env, send = fetch) {
  requireOk(['status', 'activate', 'probe'].includes(mode), 'Expected status, activate or probe');
  const token = env.SANITY_TOKEN?.trim();
  requireOk(token, 'SANITY_TOKEN is not configured');
  requireOk(config.url === target && config.dataset === 'production', 'Unexpected webhook destination');
  async function request(url, credential, method = 'GET', data) {
    const response = await send(url, {
      method, redirect: 'error', signal: AbortSignal.timeout(15000),
      headers: { Authorization: 'Bearer ' + credential, 'content-type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
    requireOk(response.ok, (url === target ? 'Worker' : 'Sanity') + ' ' + method + ' HTTP ' + response.status);
    return response.json();
  }
  const sanity = (path, method, body) => request(hooks + path, token, method, body);
  const candidates = (await sanity('')).filter(matchesTarget);
  requireOk(candidates.length <= 1, 'Multiple matching hooks. Review them in Sanity before proceeding.');
  const current = candidates[0];
  const active = (hook) => Boolean(hook && hook.isDisabled === false && !hook.isDisabledByUser);
  const path = (hook) => '/' + encodeURIComponent(hook.id);
  if (mode === 'status') {
    if (!current) return { found: false };
    const attempts = await sanity(path(current) + '/attempts?limit=10');
    return { found: true, active: active(current), matches: matchesRule(current),
      recentHttp: attempts.map(a => Number(a.resultCode) || null),
      delivered: attempts.filter(a => !a.inProgress && !a.isFailure && a.resultCode === 200).length };
  }
  if (mode === 'probe') {
    requireOk(active(current) && matchesRule(current), 'Expected a verified, enabled hook');
    return probe(path(current), sanity, body => request(api + '/data/mutate/production?visibility=sync', token, 'POST', body));
  }

  // Only an identical dedicated hook may be resumed. Never replace another integration.
  requireOk(!current || (matchesRule(current) && current.url === target &&
    current.name === config.name && !current.secret), 'Existing hook has a different configuration. Review in Sanity.');
  const secret = env.REVALIDATE_SECRET?.trim();
  requireOk(secret && secret !== '<REVALIDATE_SECRET>' && secret !== token, 'Need a dedicated REVALIDATE_SECRET');
  const response = await request(target, secret, 'POST', { _type: 'portfolio' });
  requireOk(response.ok && response.tags?.length === 1 && response.tags[0] === 'sanity:portfolio'
    && response.paths?.length === 0, 'Unexpected revalidation response');
  const headers = { Authorization: 'Bearer ' + secret };
  let hook = current;
  if (!hook) {
    const spec = { ...config, headers, description: 'Published Sanity changes refresh Jon Branding content.' };
    delete spec.secret;
    hook = await sanity('', 'POST', spec);
  }
  requireOk(hook.id && hook.url === target && matchesRule(hook), 'Created hook needs review');
  requireOk(!hook.isDisabled || hook.isDisabledByUser, 'Provider has disabled this hook');
  if (!active(hook)) {
    await sanity(path(hook), 'PATCH', { headers, isDisabledByUser: false });
  } else {
    requireOk(Object.entries(hook.headers ?? {}).some(([k, v]) => k.toLowerCase() === 'authorization'
      && v === headers.Authorization), 'Active hook header cannot be verified. Check delivery using probe.');
  }
  const verified = await sanity(path(hook));
  requireOk(active(verified) && matchesRule(verified) && verified.url === target, 'Activation not confirmed');
  return { active: true, preflight: true, created: !current };
}

async function probe(path, sanity, mutate) {
  // A dotted ID is private in Sanity, including on a public dataset. Never touch a customer case.
  const nonce = randomUUID();
  const id = 'webhookcheck.' + nonce;
  const slug = 'jb-check-' + nonce;
  const seen = new Set();
  async function delivered(expected) {
    for (let n = 0; n < 10; n++) {
      const messages = await sanity(path + '/messages?limit=25');
      for (const m of messages) {
        if (!m.id || seen.has(m.id) || m.resultCode !== 200) continue;
        let body;
        try { body = JSON.parse(m.payload); } catch { continue; }
        if (body?._type === 'portfolio' && body.slug === expected) {
          seen.add(m.id);
          return;
        }
      }
      await delay(2000);
    }
    throw new SafeError('No matching HTTP 200 delivery was observed');
  }
  const change = mutation => mutate({ mutations: [mutation] });
  const value = current => ({ _type: 'slug', current });
  try {
    await change({ create: { _id: id, _type: 'portfolio', slug: value(slug) } });
    await delivered(slug);
    await change({ patch: { id, set: { slug: value(slug + '-edited') } } });
    await delivered(slug + '-edited');
  } finally {
    // The ID is freshly generated and scoped to this run, even on a timed-out create.
    await change({ delete: { id } });
  }
  await delivered(slug + '-edited');
  return { privateProbe: true, created: 200, edited: 200, deleted: 200, deliveries: seen.size };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await manageWebhook(process.argv[2] ?? 'status', process.env)));
  } catch (error) {
    console.error(error instanceof SafeError ? error.message : 'Request failed. Check connection and API access.');
    process.exitCode = 1;
  }
}
