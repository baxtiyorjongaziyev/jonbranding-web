import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TrademarkClassAdvisor from './trademark-class-advisor';

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn(() => '/xizmatlar/patent-kalkulyatori') }));
vi.mock('next/navigation', () => ({ usePathname }));
afterEach(() => vi.unstubAllGlobals());

it('shows explicit conditions but only applies the principal classes', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    json: async () => ({ classes: [
      { number: 25, title: 'Kiyim', role: 'asosiy', reason: 'O‘z brendidagi kiyimlar', items: [] },
      { number: 35, title: 'Savdo', role: 'yordamchi', reason: 'Alohida savdo xizmati', condition: 'Boshqalarning tovarlari uchun do‘kon bo‘lsa', items: [] },
    ] }),
  })));
  const apply = vi.fn();
  render(<TrademarkClassAdvisor activity="Kiyim ishlab chiqaramiz" translations={undefined} onApply={apply} />);
  fireEvent.click(screen.getByRole('button', { name: 'Mos sinflarni tavsiya qilish' }));
  const submit = await screen.findByRole('button', { name: /Faqat asosiy.*\(1 ta\)/ });
  expect(screen.getByText(/Boshqalarning tovarlari uchun/)).toBeInTheDocument();
  expect(apply).not.toHaveBeenCalled();
  fireEvent.click(submit);
  expect(apply).toHaveBeenCalledExactlyOnceWith(1);
});

it.each([
  ['/xizmatlar/patent-kalkulyatori', 'uz'],
  ['/uz/xizmatlar/patent-kalkulyatori', 'uz'],
  ['/ru/xizmatlar/patent-kalkulyatori', 'ru'],
  ['/en/xizmatlar/patent-kalkulyatori', 'en'],
  ['/zh/xizmatlar/patent-kalkulyatori', 'zh'],
])('uses the supported API language for %s', async (path, lang) => {
  usePathname.mockReturnValue(path);
  const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({ classes: [] }) }));
  vi.stubGlobal('fetch', fetchMock);
  render(<TrademarkClassAdvisor activity="Nonvoyxona" translations={undefined} onApply={vi.fn()} />);
  fireEvent.click(screen.getByRole('button', { name: 'Mos sinflarni tavsiya qilish' }));
  await screen.findByText(/Mos sinf topilmadi/);
  expect(fetchMock).toHaveBeenCalledWith('/api/trademark-classes', expect.objectContaining({
    body: JSON.stringify({ industry: 'Nonvoyxona', lang }),
  }));
});
