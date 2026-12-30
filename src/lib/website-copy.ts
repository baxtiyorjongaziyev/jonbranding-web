// Used by Studio migration, the server and the optional text editor.
// Editable paths are existing own text fields. Never expose UTM, route,
// integration, form-identity, pricing or HTML attributes as arbitrary data.
export type CopyPatch = { path: string; value: string };
export type PublicEdits = Record<string, CopyPatch[]>;

const reserved = /^(?:__proto__|constructor|prototype|href|src|slug|url|id|key|type|variant|icon|tracking|nameAttribute|value|price|separate|saving|priceKind|action|phone|email|endpoint|color|theme|currencyCode|asset|path|event|data|code|hash|colorHex)$/i;
const tag = /<[a-z!/]|\+998[ -]*\d/i;
const technical = /^(?:https?:|tel:|mailto:|javascript:|data:|\/|#(?:[\w-]+)$)/i;
export const formatTokens = (text: string) => text.match(/\{\{?[^{}]{1,90}\}\}?|%[ds]/g)?.sort().join('|') ?? '';

function keysOf(path: string): string[] {
  return path === '$' ? [] : path.split('.');
}

export function isEditorialText(path: string, value: unknown): value is string {
  return typeof value === 'string' && Boolean(value.trim()) && value.length <= 5000
    && !tag.test(value) && !technical.test(value.trim())
    && (path === '$' || keysOf(path).every(key => /^[a-z0-9_-]+$/i.test(key) && !reserved.test(key)));
}

export function textFields(object: unknown, path = ''): Map<string, string> {
  const fields = new Map<string, string>();
  const walk = (node: unknown, name: string) => {
    if (isEditorialText(name || '$', node)) fields.set(name || '$', node);
    if (node && typeof node === 'object') {
      for (const [key, value] of Object.entries(node)) walk(value, name ? name + '.' + key : key);
    }
  };
  walk(object, path);
  return fields;
}

function currentText(section: unknown, keys: string[]) {
  let cursor = section;
  for (const key of keys) {
    if (!cursor || typeof cursor !== 'object' || !Object.hasOwn(cursor, key)) return;
    cursor = (cursor as Record<string, unknown>)[key];
  }
  return cursor;
}

export function permittedText(section: unknown, patch: CopyPatch) {
  if (!patch || typeof patch.path !== 'string' || patch.path.length > 240 || !isEditorialText(patch.path, patch.value)) return false;
  const base = currentText(section, keysOf(patch.path));
  return isEditorialText(patch.path, base) && base !== patch.value &&
    formatTokens(patch.value) === formatTokens(base);
}

function replaceOwnText(current: unknown, keys: string[], value: string): unknown {
  if (!keys.length) return value;
  if (!current || typeof current !== 'object') return current;
  const [key, ...rest] = keys;
  if (Array.isArray(current)) {
    return current.map((item, index) => String(index) === key ? replaceOwnText(item, rest, value) : item);
  }
  return Object.fromEntries(Object.entries(current).map(([name, item]) =>
    [name, name === key ? replaceOwnText(item, rest, value) : item]));
}

export function applyText<T>(section: T, changes?: CopyPatch[]): T {
  if (!Array.isArray(changes) || !changes.length) return section;
  let result = section;
  for (const patch of changes) {
    if (!permittedText(section, patch)) continue;
    const keys = keysOf(patch.path);
    if (!keys.length) return patch.value as T;
    result = replaceOwnText(result, keys, patch.value) as T;
  }
  return result;
}

export function applySections<T extends Record<string, unknown>>(dictionary: T, edits: PublicEdits): T {
  const changed = Object.entries(edits).filter(([key]) => Object.hasOwn(dictionary, key) && !reserved.test(key));
  if (!changed.length) return dictionary;
  return { ...dictionary, ...Object.fromEntries(changed.map(([key, values]) => [
    key, applyText(dictionary[key], values),
  ])) };
}
