import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import TrademarkClassAdvisor from './trademark-class-advisor';

const { usePathname } = vi.hoisted(() => ({ usePathname: vi.fn(() => '/xizmatlar/patent-kalkulyatori') }));
vi.mock('next/navigation', () => ({ usePathname }));
afterEach(() => vi.unstubAllGlobals());

const CLASSES = [
  { number: 25, title: 'Kiyim', role: 'asosiy', reason: 'O‘z brendidagi kiyimlar', items: [] },
  { number: 35, title: 'Savdo', role: 'yordamchi', reason: 'Savdo', condition: 'Boshqalarning tovarlari uchun do‘kon bo‘lsa', items: [] },
];
const stubFetch = (response: { ok: boolean; status?: number; classes?: unknown }) => {
  const mock = vi.fn(async () => ({ ok: response.ok, status: response.status ?? 200, json: async () => ({ classes: response.classes }) }));
  vi.stubGlobal('fetch', mock);
  return mock;
};
const button = () => screen.getByRole('button', { name: 'AI mos sinflarni topsin' });

function Harness({ onSelect, initial = 'Kiyim ishlab chiqaramiz' }: { onSelect: (n: number[]) => void; initial?: string }) {
  const [activity, setActivity] = useState(initial);
  return (
    <>
      <input aria-label="faoliyat" value={activity} onChange={(e) => setActivity(e.target.value)} />
      <TrademarkClassAdvisor activity={activity} translations={{ advisorExamples: 'Kafe|Onlayn do‘kon' }} onActivityChange={setActivity} onSelect={onSelect} />
    </>
  );
}

it('selects only principal classes at first; conditional ones follow the client’s tick', async () => {
  stubFetch({ ok: true, classes: CLASSES });
  const select = vi.fn();
  render(<Harness onSelect={select} />);
  fireEvent.click(button());
  const conditional = await screen.findByRole('checkbox', { name: /35-sinf.*Boshqalarning tovarlari/ });
  expect(conditional).not.toBeChecked();
  expect(select).toHaveBeenLastCalledWith([25]);
  fireEvent.click(conditional);
  expect(select).toHaveBeenLastCalledWith([25, 35]);
  fireEvent.click(screen.getByRole('checkbox', { name: /25-sinf/ }));
  expect(select).toHaveBeenLastCalledWith([35]);
});

it('keeps the result but marks it stale when the text changes', async () => {
  stubFetch({ ok: true, classes: CLASSES });
  render(<Harness onSelect={vi.fn()} />);
  fireEvent.click(button());
  await screen.findByRole('checkbox', { name: /25-sinf/ });
  fireEvent.change(screen.getByLabelText('faoliyat'), { target: { value: 'Mebel' } });
  expect(screen.getByText(/Matn o'zgardi/)).toBeInTheDocument();
  expect(screen.getByRole('checkbox', { name: /25-sinf/ })).toBeInTheDocument();
});

it('fills the activity from an example', () => {
  render(<Harness onSelect={vi.fn()} initial="" />);
  expect(button()).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Kafe' }));
  expect(screen.getByLabelText('faoliyat')).toHaveValue('Kafe');
  expect(button()).toBeEnabled();
});

it.each([[429, /Bir daqiqadan keyin/], [503, /Tavsiya hozir ishlamadi/]])('explains a %s response and leaves the count alone', async (status, message) => {
  stubFetch({ ok: false, status });
  const select = vi.fn();
  render(<Harness onSelect={select} />);
  fireEvent.click(button());
  expect(await screen.findByText(message)).toBeInTheDocument();
  expect(select).not.toHaveBeenCalled();
  expect(button()).toBeEnabled();
});

it.each([
  ['/xizmatlar/patent-kalkulyatori', 'uz'],
  ['/uz/xizmatlar/patent-kalkulyatori', 'uz'],
  ['/ru/xizmatlar/patent-kalkulyatori', 'ru'],
  ['/en/xizmatlar/patent-kalkulyatori', 'en'],
  ['/zh/xizmatlar/patent-kalkulyatori', 'zh'],
])('uses the supported API language for %s', async (path, lang) => {
  usePathname.mockReturnValue(path);
  const fetchMock = stubFetch({ ok: true, classes: [] });
  const select = vi.fn();
  render(<Harness onSelect={select} initial="Nonvoyxona" />);
  fireEvent.click(button());
  await screen.findByText(/Mos sinf topilmadi/);
  expect(select).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledWith('/api/trademark-classes', expect.objectContaining({
    body: JSON.stringify({ industry: 'Nonvoyxona', lang }),
  }));
});
