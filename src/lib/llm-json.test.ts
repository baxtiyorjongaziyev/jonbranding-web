import { describe, expect, it } from 'vitest';
import { escapeControlCharsInStrings, parseLlmJson } from './llm-json';

describe('parseLlmJson', () => {
  it('reads valid JSON wrapped in a code fence', () => {
    expect(parseLlmJson<{ a: number }>('```json\n{"a": 1}\n```')).toEqual({ a: 1 });
  });

  it('repairs raw newlines and tabs inside string values', () => {
    const reply = '{\n  "title": "T",\n  "content": "Birinchi qator\nIkkinchi\tqator\r\n## Bo\'lim"\n}';
    expect(() => JSON.parse(reply)).toThrow();
    expect(parseLlmJson<{ title: string; content: string }>(reply)).toEqual({
      title: 'T',
      content: "Birinchi qator\nIkkinchi\tqator\r\n## Bo'lim",
    });
  });

  it('keeps escaped quotes and existing escapes intact', () => {
    const reply = '{"content": "U \\"sifat\\" dedi\\nva\nketdi \\\\"}';
    expect(parseLlmJson<{ content: string }>(reply).content).toBe('U "sifat" dedi\nva\nketdi \\');
  });

  it('escapes other control characters as \\u00XX', () => {
    expect(escapeControlCharsInStrings('{"a": "x\u0001y"}')).toBe('{"a": "x\\u0001y"}');
  });

  it('still throws on JSON that is broken for another reason', () => {
    expect(() => parseLlmJson('{"a": 1,}')).toThrow();
    expect(() => parseLlmJson('javob yo‘q')).toThrow('Gemini javobi JSON emas');
    expect(() => parseLlmJson('} teskari {')).toThrow('Gemini javobi JSON emas');
  });
});
