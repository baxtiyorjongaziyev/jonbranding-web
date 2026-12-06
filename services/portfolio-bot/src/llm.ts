import { execFile } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { callGemini } from './gemini.js';

/**
 * Yagona LLM chaqiruvi. `CLAUDE_CODE_OAUTH_TOKEN` bo'lsa — Claude (Claude Code CLI, `claude setup-token`
 * bilan olingan obuna tokeni), aks holda — Gemini. Chaqiruvchilar Gemini formatidagi `body`ni beradi
 * (contents[].parts[] — `text` va `inlineData` rasmlar), shu yerda Claude uchun prompt + rasm fayllariga aylantiriladi.
 */

type Part = { text?: string; inlineData?: { mimeType: string; data: string } };
type GeminiBody = { contents?: Array<{ parts?: Part[] }> };

export function llmProvider(): 'claude' | 'gemini' | null {
  if (process.env.LLM_PROVIDER === 'claude' || process.env.CLAUDE_CODE_OAUTH_TOKEN || process.env.ANTHROPIC_API_KEY) return 'claude';
  if (process.env.GEMINI_API_KEY) return 'gemini';
  return null;
}

const SAFE_EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

/** Claude CLI'ga faqat kerakli env — SANITY_TOKEN, TG_SESSION va boshqa sirlar uzatilmaydi. */
export function claudeEnv(src: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  const keep = ['PATH', 'HOME', 'USERPROFILE', 'APPDATA', 'LOCALAPPDATA', 'TMPDIR', 'TEMP', 'TMP', 'SYSTEMROOT',
    'CLAUDE_CODE_OAUTH_TOKEN', 'ANTHROPIC_API_KEY', 'CLAUDE_MODEL'];
  return Object.fromEntries(keep.filter((k) => src[k] !== undefined).map((k) => [k, src[k]]));
}

/** Gemini body'ni Claude prompti + vaqtinchalik rasm fayllariga aylantiradi (test qilinadi). */
export function toClaudePrompt(body: GeminiBody, dir: string): { prompt: string; images: string[] } {
  const texts: string[] = [];
  const images: string[] = [];
  for (const content of body.contents ?? []) {
    for (const part of content.parts ?? []) {
      if (part.text) texts.push(part.text);
      if (part.inlineData) {
        // Faqat ma'lum rasm kengaytmalari — MIME qiymati fayl yo'liga to'g'ridan-to'g'ri tushmaydi.
        const ext = SAFE_EXT[part.inlineData.mimeType.toLowerCase()] ?? 'jpg';
        const file = path.join(dir, `image_${images.length}.${ext}`);
        fs.writeFileSync(file, Buffer.from(part.inlineData.data, 'base64'));
        images.push(file);
      }
    }
  }
  let prompt = texts.join('\n\n');
  if (images.length) {
    prompt +=
      `\n\nRASMLAR (${images.length} ta, tartib raqami 0 dan boshlanadi — javobdagi indekslar shu tartibga mos bo'lsin). ` +
      `Har birini Read vositasi bilan ko'rib chiq (joriy papkada):\n` +
      images.map((f, i) => `${i}: ./${path.basename(f)}`).join('\n');
  }
  prompt += '\n\nFaqat so\'ralgan javobni qaytar, izohsiz.';
  return { prompt, images };
}

function runClaude(prompt: string, cwd: string, timeout: number): Promise<string> {
  // Read faqat ish papkasi (vaqtinchalik rasm papkasi) ichida; boshqa vositalar o'chirilgan.
  const args = [
    '-p', '--output-format', 'json', '--max-turns', '15',
    '--allowedTools', 'Read(./**)',
    '--disallowedTools', 'Bash', 'Write', 'Edit', 'WebFetch', 'WebSearch',
  ];
  if (process.env.CLAUDE_MODEL) args.push('--model', process.env.CLAUDE_MODEL);
  return new Promise((resolve, reject) => {
    const child = execFile(
      process.env.CLAUDE_BIN || 'claude',
      args,
      { cwd, timeout, maxBuffer: 20 * 1024 * 1024, env: claudeEnv() },
      (err, stdout, stderr) => {
        if (err) return reject(new Error(`Claude CLI xatosi: ${err.message} ${String(stderr).slice(0, 300)}`));
        try {
          const out = JSON.parse(stdout) as { result?: string; is_error?: boolean };
          if (out.is_error) return reject(new Error(`Claude xatosi: ${String(out.result).slice(0, 300)}`));
          resolve(out.result ?? '');
        } catch {
          reject(new Error(`Claude JSON qaytarmadi: ${stdout.slice(0, 200)}`));
        }
      },
    );
    child.stdin?.end(prompt);
  });
}

export async function callLLM(body: object, opts: { timeout: number; rounds?: number }): Promise<string> {
  if (llmProvider() !== 'claude') return callGemini(body, opts);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-'));
  try {
    const { prompt } = toClaudePrompt(body as GeminiBody, dir);
    // Rasmlar bilan Claude sekinroq — kamida 3 daqiqa.
    return await runClaude(prompt, dir, Math.max(opts.timeout, 180_000));
  } catch (err) {
    // Claude ishlamasa va Gemini kaliti bo'lsa — Gemini bilan davom etamiz.
    if (!process.env.GEMINI_API_KEY) throw err;
    console.warn("[llm] Claude ishlamadi, Gemini'ga o'tildi:", (err as Error).message);
    return callGemini(body, opts);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
