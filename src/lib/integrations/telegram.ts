import { logger } from '@/lib/logger';
import { parse, defaultTreeAdapter, type DefaultTreeAdapterTypes } from 'parse5';

type HtmlNode = DefaultTreeAdapterTypes.Node;

/** Document order, without recursive calls on deeply nested HTML. */
function* walkHtml(root: HtmlNode): Generator<HtmlNode> {
  const stack: HtmlNode[] = [root];
  while (stack.length) {
    const node = stack.pop()!;
    yield node;
    if ('childNodes' in node) {
      for (let i = node.childNodes.length - 1; i >= 0; i--) {
        stack.push(node.childNodes[i]);
      }
    }
  }
}

function findPost(html: string, keyword: string): string | null {
  const lowerKeyword = keyword.toLowerCase();
  for (const node of walkHtml(parse(html))) {
    if (!defaultTreeAdapter.isElementNode(node)) continue;
    const classes = node.attrs.find((attr) => attr.name === 'class')?.value.split(/\s+/);
    if (!classes?.includes('tgme_widget_message_text')) continue;
    const text = Array.from(walkHtml(node))
      .filter((child) => defaultTreeAdapter.isTextNode(child))
      .map((child) => child.value)
      .join('');
    if (text.toLowerCase().includes(lowerKeyword)) return text || null;
  }
  return null;
}

/**
 * Telegram ochiq web sahifasidan (t.me/s/...) berilgan kanal va qidiruv so'zi bo'yicha postlarni izlaydi.
 */
export async function scrapeTelegramPosts(channel: string, keyword: string): Promise<string | null> {
  try {
    const url = `https://t.me/s/${channel}`;
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
      },
      next: { revalidate: 0 },
    });

    if (!response.ok) {
      logger.error(`[Telegram Scraper] Error fetching channel ${channel}: ${response.statusText}`);
      return null;
    }

    const html = await response.text();
    const foundText = findPost(html, keyword);

    if (foundText) {
      logger.info(`[Telegram Scraper] Found matching post for keyword: ${keyword}`);
      return foundText;
    } else {
      logger.info(`[Telegram Scraper] No matching post found for keyword: ${keyword}`);
      return null;
    }
  } catch (error) {
    logger.error(`[Telegram Scraper] Global error:`, error);
    return null;
  }
}
