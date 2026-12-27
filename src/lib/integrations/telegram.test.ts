import { afterEach, describe, expect, it, vi } from 'vitest';
import { scrapeTelegramPosts } from './telegram';

afterEach(() => vi.unstubAllGlobals());

function htmlResponse(html: string) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true, text: async () => html,
  }));
}

describe('Telegram portfolio HTML, mocked response only', () => {
  it('returns first matching post, preserving nested text and decoded entities', async () => {
    htmlResponse('<div class="tgme_widget_message_text">Other</div>' +
      '<div class="before tgme_widget_message_text after">MIRO <strong>sut</strong> &amp; qadoq</div>' +
      '<div class="tgme_widget_message_text">Miro second</div>');
    expect(await scrapeTelegramPosts('synthetic', 'miro')).toBe('MIRO sut & qadoq');
  });

  it('does not match a class substring or non-post text', async () => {
    htmlResponse('<div class="tgme_widget_message_text_extra">MIRO</div><p>MIRO</p>');
    expect(await scrapeTelegramPosts('synthetic', 'miro')).toBeNull();
  });

  it('handles malformed unicode without discarding a later valid matching post', async () => {
    htmlResponse('<p>' + String.fromCharCode(0xdc00, 0xdc00) + '</p>' +
      '<div class="tgme_widget_message_text">MIRO sut</div>');
    expect(await scrapeTelegramPosts('synthetic', 'miro')).toBe('MIRO sut');
  });
});
