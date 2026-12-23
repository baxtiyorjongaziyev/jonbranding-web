// LLM javobidan JSON obyektini ajratib o'qish.
// Model ba'zan satr ichida haqiqiy yangi qator yoki tab qoldiradi — bu JSON qoidasiga zid
// ("Bad control character in string literal"). Shunday bo'lsa, satr ichidagi boshqaruv
// belgilarini qochirib, yana bir marta o'qiymiz.

const SHORT_ESCAPES: Record<string, string> = { '\n': '\\n', '\r': '\\r', '\t': '\\t' };

/** JSON satrlari ichidagi xom boshqaruv belgilarini (U+0000–U+001F) qochiradi. */
export function escapeControlCharsInStrings(json: string): string {
  let out = '';
  let inString = false;
  let escaped = false;
  for (const char of json) {
    if (!inString) {
      if (char === '"') inString = true;
      out += char;
    } else if (escaped) {
      escaped = false;
      out += char;
    } else if (char === '\\') {
      escaped = true;
      out += char;
    } else if (char === '"') {
      inString = false;
      out += char;
    } else if (char < ' ') {
      out += SHORT_ESCAPES[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`;
    } else {
      out += char;
    }
  }
  return out;
}

export function parseLlmJson<T>(reply: string): T {
  const start = reply.indexOf('{');
  const end = reply.lastIndexOf('}');
  if (start === -1 || end < start) throw new Error('Gemini javobi JSON emas');
  const json = reply.slice(start, end + 1);
  try {
    return JSON.parse(json) as T;
  } catch (error) {
    const repaired = escapeControlCharsInStrings(json);
    if (repaired === json) throw error;
    return JSON.parse(repaired) as T;
  }
}
