import { createSign } from 'node:crypto';

const project = 'jonbranding-85662071-ea38e';
const database = 'ai-studio-cab24ca1-84fa-4f82-b5cb-5ab2ebac8a44';
const collection = 'telegram_portfolio_queue';
const root = `https://firestore.googleapis.com/v1/projects/${project}/databases/${database}/documents`;
const tokenUrl = 'https://oauth2.googleapis.com/token';

export type QueuedGroup = {
  caption: string;
  photos: string[];
  updatedAt: number;
  processed?: boolean;
  claimedAt?: number | null;
};

type Value = {
  integerValue?: string;
  stringValue?: string;
  booleanValue?: boolean;
  nullValue?: null;
  arrayValue?: { values?: Value[] };
};
type Doc = { name: string; updateTime: string; fields: Record<string, Value> };
type Changes = Record<string, string | number | boolean | null | string[]>;

function encode(value: Changes[string]): Value {
  if (value === null) return { nullValue: null };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  if (typeof value === 'number') return { integerValue: String(value) };
  if (typeof value === 'boolean') return { booleanValue: value };
  return { stringValue: value };
}

function decode({ fields }: Doc): QueuedGroup {
  return {
    caption: fields.caption?.stringValue ?? '',
    photos: (fields.photos?.arrayValue?.values ?? []).flatMap((v) => (v.stringValue ? [v.stringValue] : [])),
    updatedAt: Number(fields.updatedAt?.integerValue ?? 0),
    processed: fields.processed?.booleanValue ?? false,
    claimedAt: Number(fields.claimedAt?.integerValue ?? 0) || null,
  };
}

// Keep the credential scoped to this route. The Admin SDK loads protobuf code
// that can require dynamic evaluation in the Workers runtime.
async function accessToken() {
  const raw = process.env.PORTFOLIO_FIREBASE_JSON;
  if (!raw) throw new Error('PORTFOLIO_FIREBASE_JSON is not set');
  const account = JSON.parse(raw);
  if (account.client_email !== `portfolio-queue-worker@${project}.iam.gserviceaccount.com`) {
    throw new Error('Unexpected portfolio service account');
  }
  const now = Math.floor(Date.now() / 1000);
  const part = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');
  const input =
    part({ alg: 'RS256', typ: 'JWT' }) +
    '.' +
    part({
      iss: account.client_email,
      scope: 'https://www.googleapis.com/auth/datastore',
      aud: tokenUrl,
      iat: now,
      exp: now + 600,
    });
  const signature = createSign('RSA-SHA256').update(input).sign(account.private_key, 'base64url');
  const response = await fetch(tokenUrl, {
    method: 'POST',
    redirect: 'manual',
    cache: 'no-store',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: input + '.' + signature,
    }),
  });
  if (!response.ok) throw new Error('Portfolio OAuth ' + response.status);
  const result = (await response.json()) as { access_token?: string };
  if (!result.access_token) throw new Error('Missing portfolio access token');
  return result.access_token;
}

export async function portfolioQueue() {
  const token = await accessToken();
  async function request(path: string, method = 'GET', body?: object) {
    return fetch(root + path, {
      method,
      cache: 'no-store',
      redirect: 'manual',
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  }
  function path(key: string) {
    if (!/^[a-zA-Z0-9_-]+$/.test(key)) throw new Error('Invalid portfolio queue ID');
    return '/' + collection + '/' + key;
  }
  async function write(key: string, changes: Changes, version: string | null) {
    const params = new URLSearchParams();
    if (version) params.set('currentDocument.updateTime', version);
    else params.set('currentDocument.exists', 'false');
    const fields: Record<string, Value> = {};
    for (const [k, v] of Object.entries(changes)) {
      params.append('updateMask.fieldPaths', k);
      fields[k] = encode(v);
    }
    const res = await request(path(key) + '?' + params, 'PATCH', { fields });
    if (res.status === 409 || res.status === 400 || res.status === 412) {
      const error = (await res.json()) as { error?: { status?: string } };
      if (['FAILED_PRECONDITION', 'ALREADY_EXISTS', 'ABORTED'].includes(error.error?.status ?? ''))
        return false;
    }
    if (!res.ok) throw new Error('Portfolio queue write ' + res.status);
    return true;
  }
  // Compare and swap protects album updates and claims across concurrent invocations.
  async function change(key: string, edit: (group: QueuedGroup | null) => Changes | null) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const res = await request(path(key));
      if (!res.ok && res.status !== 404) throw new Error('Portfolio queue read ' + res.status);
      const doc = res.ok ? ((await res.json()) as Doc) : null;
      const group = doc ? decode(doc) : null;
      const changes = edit(group);
      if (!changes) return null;
      if (await write(key, changes, doc?.updateTime ?? null)) return group;
    }
    throw new Error('Concurrent portfolio queue update');
  }
  async function pending() {
    const res = await request(':runQuery', 'POST', {
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: {
          fieldFilter: { field: { fieldPath: 'processed' }, op: 'EQUAL', value: { booleanValue: false } },
        },
        limit: 5,
      },
    });
    if (!res.ok) throw new Error('Portfolio queue query ' + res.status);
    const rows = (await res.json()) as { document?: Doc }[];
    return rows.flatMap(({ document }) =>
      document
        ? [
            {
              id: document.name.split('/').pop()!,
              data: decode(document),
            },
          ]
        : []
    );
  }
  return { change, pending };
}
