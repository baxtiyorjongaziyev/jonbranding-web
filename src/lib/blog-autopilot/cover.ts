// Blog muqovasi uchun rasm API'si (OpenAI, Gemini). Standart o'chiq, faqat BLOG_COVERS=api da ishlaydi:
// asosiy yo'l — obuna orqali chizilgan rasm, Drive papkasidan (drive-covers.ts).
// Hujjat: docs/BLOG-AVTOMAT.md ("Muqova"). Rasm generatsiyasi faqat pullik Gemini tarifida ishlaydi;
// ishlamasa xato qaytadi va maqola chizma zaxira muqovada qoladi (src/lib/blog-cover.ts).
// API: Interactions (https://aistudio.google.com/docs/image-generation, 2026-12-14 da tekshirilgan).

import { getBlogCoverKey } from '@/lib/blog-cover';

/** Sifat/narx bo'yicha tartib: birinchisi ishlamasa (404/429/5xx) keyingisi. */
export const COVER_MODELS = ['gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image'];

/**
 * Har xizmat uchun sahna: bitta aniq buyum, odam va yozuvsiz. Har birida bitta bo'sh kobalt ko'k yuza bor:
 * original logo keyin o'sha yerga bosiladi (cover-logo.ts).
 */
const SCENES: Record<string, string> = {
  'logo-dizayni':
    'a designer\'s desk seen from a low three-quarter angle: a closed cobalt blue hardcover notebook lying flat in the foreground, behind it an open sketchbook with abstract geometric pencil shapes (circles, arcs, grids, no letters), a mechanical pencil and a metal ruler',
  'qadoq-dizayni':
    'three unbranded product packages on a table: in front a wide carton box whose whole front face is plain cobalt blue, behind it a kraft paper pouch and a glass jar with a blank white label',
  patent:
    'a closed cobalt blue hardcover document folder lying flat on a wooden desk, with a round wooden rubber stamp, a black ink pad and a fountain pen standing well apart beside it',
  brandbook:
    'a closed cobalt blue hardcover brand guidelines book lying flat on a desk, behind it an open book with abstract grid layouts (no readable text) and a fan of white, grey and black paper chips',
  neyming:
    'a wall of blank white and cream sticky notes and index cards pinned in rows, with one large landscape cobalt blue blank card pinned in the centre, a marker pen resting on a shelf below',
  'firmenniy-stil':
    'a neat stationery set laid on a table: a closed cobalt blue hardcover notebook in front, blank white business cards in a stack, a blank letterhead, an envelope and a black pen',
  'posm-materiallar':
    'the aisle of a bright modern grocery store with a blank white free-standing display stand in the foreground, topped by a wide flat cobalt blue header board, products on the shelves out of focus',
  'car-wrap-design':
    'a plain white delivery van parked side-on in a clean bright workshop, one large flat rectangular cobalt blue vinyl panel applied to the middle of its side, a squeegee and rolls of white film on a workbench',
  targeting:
    'a closed cobalt blue hardcover notebook lying flat on a desk in the foreground, a smartphone and a laptop behind it, both screens showing only soft blurred grey abstract charts (no interface text), a cup of coffee nearby',
  general:
    'a calm creative studio desk with a closed cobalt blue hardcover notebook lying flat in the foreground, white and grey paper samples and a ceramic cup',
};

/** Logo joyi: cover-logo.ts shu shartlarga mos yuzani topadi. O'zgartirsangiz, ikkalasini birga o'zgartiring. */
export const LOGO_SURFACE =
  'The cobalt blue surface is the only blue thing in the picture: one flat, smooth, completely blank rectangle (never a long narrow strip), left empty because a logo is printed on it later. All four of its corners are visible, nothing lies on it or overlaps it, it is evenly lit with no hard shadow or glare across it, its upper edge is close to horizontal, and it spans at least a quarter of the image width.';

export function buildCoverPrompt(post: { title: string; relatedService?: string | null; keywords?: string[] | null }): string {
  const scene = SCENES[getBlogCoverKey(post)] ?? SCENES.general;
  return [
    `Editorial photograph for a magazine article about: "${post.title}".`,
    `Scene: ${scene}.`,
    'A real photograph, not an illustration: shot on a full-frame camera with a 50mm lens at f/4, natural daylight from a window on the left, soft real shadows, slight film grain, true-to-life textures with small imperfections (paper fibres, dust, uneven edges), shallow depth of field.',
    'Colour palette: white and warm off-white surfaces, near-black details and exactly one cobalt blue accent. Minimal, uncluttered, generous empty space, horizontal composition with the subject near the centre.',
    LOGO_SURFACE,
    'Strictly no text, letters, numbers, logos, brand names, watermarks or user-interface text anywhere. No people, faces or hands. No 3D render, no CGI gloss, no oversaturated colours, no symmetrical stock-photo staging.',
  ].join(' ');
}

interface InteractionResponse {
  steps?: Array<{ type?: string; content?: Array<{ type?: string; data?: string; mime_type?: string }> }>;
}

export interface CoverImage {
  bytes: Uint8Array;
  mimeType: string;
  model: string;
}

/** Katta base64'ni tez ochish: mavjud bo'lsa native `Uint8Array.fromBase64` (Workers CPU limiti). */
export function decodeBase64(data: string): Uint8Array {
  const native = (Uint8Array as unknown as { fromBase64?: (value: string) => Uint8Array }).fromBase64;
  if (typeof native === 'function') return native(data);
  const binary = atob(data);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** ChatGPT'dagi rasm modeli (OpenAI API). `OPENAI_API_KEY` bo'lsa birinchi shu ishlatiladi. */
export const OPENAI_COVER_MODELS = ['gpt-image-2.6-sunburst', 'gpt-image-2.5-sunburst'];

const isOpenAiModel = (model: string) => /^(gpt-|chatgpt-)/i.test(model);

/** `BLOG_COVER_MODEL` faqat o'z provayderining navbatiga qo'shiladi. */
function modelQueue(defaults: string[], openai: boolean): string[] {
  const preferred = process.env.BLOG_COVER_MODEL?.trim();
  const own = preferred && isOpenAiModel(preferred) === openai ? preferred : undefined;
  return [...new Set([own, ...defaults].filter((m): m is string => !!m))];
}

interface OpenAiImageResponse {
  output_format?: string;
  data?: Array<{ b64_json?: string }>;
}

async function generateWithOpenAi(prompt: string, apiKey: string, timeoutMs: number): Promise<CoverImage> {
  const failures: string[] = [];
  let detail = '';
  for (const model of modelQueue(OPENAI_COVER_MODELS, true)) {
    let response: Response;
    try {
      response = await fetch('https://api.openai.com/v1/images/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          prompt,
          size: '1536x1024',
          quality: 'high',
          output_format: 'jpeg',
          output_compression: 88,
          n: 1,
        }),
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      failures.push(`${model}: ${error instanceof Error ? error.name : 'xato'}`);
      continue;
    }
    if (response.ok) {
      const data = (await response.json()) as OpenAiImageResponse;
      const b64 = data.data?.[0]?.b64_json;
      if (b64) return { bytes: decodeBase64(b64), mimeType: `image/${data.output_format || 'jpeg'}`, model };
      failures.push(`${model}: rasm qaytmadi`);
      continue;
    }
    failures.push(`${model}: ${response.status}`);
    detail = (await response.text()).slice(0, 300);
    if (response.status !== 404 && response.status !== 429 && response.status < 500) break;
  }
  throw new Error(`OpenAI rasm API ${failures.join(', ')}${detail ? ` — ${detail}` : ''}`);
}

async function generateWithGemini(prompt: string, apiKey: string, timeoutMs: number): Promise<CoverImage> {
  const queue = modelQueue(COVER_MODELS, false);
  const failures: string[] = [];
  let detail = '';
  for (const model of queue) {
    let response: Response;
    try {
      response = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey, 'Api-Revision': '2026-05-20' },
        body: JSON.stringify({
          model,
          input: [{ type: 'text', text: prompt }],
          response_format: { type: 'image', aspect_ratio: '16:9', image_size: '2K', mime_type: 'image/jpeg' },
        }),
        redirect: 'manual',
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      failures.push(`${model}: ${error instanceof Error ? error.name : 'xato'}`);
      continue;
    }
    if (response.ok) {
      const data = (await response.json()) as InteractionResponse;
      const image = (data.steps ?? [])
        .filter((step) => step.type === 'model_output')
        .flatMap((step) => step.content ?? [])
        .find((part) => part.type === 'image' && part.data);
      if (image?.data) return { bytes: decodeBase64(image.data), mimeType: image.mime_type || 'image/jpeg', model };
      failures.push(`${model}: rasm qaytmadi`);
      continue;
    }
    failures.push(`${model}: ${response.status}`);
    detail = (await response.text()).slice(0, 300);
    if (response.status !== 404 && response.status !== 429 && response.status < 500) break;
  }
  throw new Error(`Gemini rasm API ${failures.join(', ')}${detail ? ` — ${detail}` : ''}`);
}

/** Avval ChatGPT rasm modeli (kalit bo'lsa), keyin Gemini. Ikkalasi ham yiqilsa — xato. */
export async function generateCoverImage(prompt: string, timeoutMs = 120_000): Promise<CoverImage> {
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (!openAiKey && !geminiKey) throw new Error('OPENAI_API_KEY ham, GEMINI_API_KEY ham sozlanmagan');
  const errors: string[] = [];
  if (openAiKey) {
    try {
      return await generateWithOpenAi(prompt, openAiKey, timeoutMs);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  if (geminiKey) {
    try {
      return await generateWithGemini(prompt, geminiKey, timeoutMs);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }
  throw new Error(errors.join(' | '));
}

interface CoverTarget {
  _id: string;
  title: string;
  slug: string;
  relatedService?: string | null;
  keywords?: string[] | null;
}

export interface CoverWriter {
  fetch<T>(query: string, params?: Record<string, unknown>): Promise<T>;
  assets: { upload(type: 'image', body: Buffer, options: { filename: string; contentType: string }): Promise<{ _id: string }> };
  patch(id: string): { set(value: Record<string, unknown>): { commit(): Promise<unknown> } };
}

/** Rasmni Sanity'ga yuklaydi. Buffer shart: Node'da @sanity/client `Blob`ni rad etadi. */
export function uploadCover(writer: CoverWriter, bytes: Uint8Array, contentType: string, filename: string): Promise<{ _id: string }> {
  return writer.assets.upload('image', Buffer.from(bytes), { filename, contentType });
}

/** Bitta maqolaga muqova: generatsiya → Sanity asset → `coverImage` maydoni. */
export async function attachCover(writer: CoverWriter, post: CoverTarget): Promise<string> {
  const image = await generateCoverImage(buildCoverPrompt(post));
  const extension = image.mimeType.includes('png') ? 'png' : 'jpg';
  const asset = await uploadCover(writer, image.bytes, image.mimeType, `blog-cover-${post.slug}.${extension}`);
  await writer
    .patch(post._id)
    .set({
      coverImage: { _type: 'image', asset: { _type: 'reference', _ref: asset._id } },
      coverGeneratedAt: new Date().toISOString(),
    })
    .commit();
  return image.model;
}

export interface BackfillResult {
  done: string[];
  failed: Array<{ slug: string; error: string }>;
  remaining: number;
}

/** Muqovasi yo'q e'lon qilingan maqolalar (yangisidan boshlab) — har chaqiruvda `limit` tadan. */
export async function backfillCovers(writer: CoverWriter, limit: number): Promise<BackfillResult> {
  const filter = '_type == "post" && !(_id in path("drafts.**")) && !defined(coverImage) && defined(slug.current)';
  const total = await writer.fetch<number>(`count(*[${filter}])`);
  const posts = await writer.fetch<CoverTarget[]>(
    `*[${filter}] | order(publishedAt desc)[0...$limit]{ _id, title, "slug": slug.current, relatedService, keywords }`,
    { limit },
  );
  const result: BackfillResult = { done: [], failed: [], remaining: total };
  for (const post of posts) {
    try {
      await attachCover(writer, post);
      result.done.push(post.slug);
      result.remaining -= 1;
    } catch (error) {
      result.failed.push({ slug: post.slug, error: String(error).slice(0, 300) });
      break; // kvota yoki tarif xatosi — qolganlarida ham takrorlanadi
    }
  }
  return result;
}
