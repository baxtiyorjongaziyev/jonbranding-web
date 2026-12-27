import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Template from './template';

describe('initial document rendering', () => {
  it('paints page content without waiting for hydration', () => {
    const html = renderToStaticMarkup(<Template><h1>Jon Branding</h1></Template>);
    expect(html).toContain('<h1>Jon Branding</h1>');
    expect(html).not.toMatch(/opacity:\s*0(?:;|")/);
    expect(html).not.toContain('translateY(6px)');
  });
});
