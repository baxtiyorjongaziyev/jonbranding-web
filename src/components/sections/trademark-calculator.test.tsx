import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TrademarkCalculator, { calculateFees } from './trademark-calculator';

// Mock matchMedia since react-hook-form/radix-ui components may use it
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock ResizeObserver for Radix UI components in jsdom
class MockResizeObserver {
  constructor(_callback: ResizeObserverCallback) {}
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = MockResizeObserver;

// Mock fetch global
global.fetch = vi.fn().mockImplementation(() =>
  Promise.resolve({
    ok: true,
    json: () => Promise.resolve({ success: true }),
  })
) as any;

const mockTranslations = {
  formTitle: "Ma'lumotlarni kiriting",
  brandNameLabel: "Brend nomi",
  brandNamePlaceholder: "Masalan: MyBrand",
  yourNameLabel: "Ismingiz",
  yourNamePlaceholder: "To'liq ismingizni kiriting",
  phoneLabel: "Telefon raqamingiz",
  phonePlaceholder: "+998901234567",
  classCountLabel: "Faoliyat turlari (klasslar) soni",
  classCountMax: "Maks. 45",
  decreaseClassCount: "Klasslar sonini kamaytirish",
  increaseClassCount: "Klasslar sonini ko'paytirish",
  personTypeLabel: "Shaxs turi",
  personTypeOptions: [
    { value: "jismoniy", label: "Jismoniy shaxs" },
    { value: "yuridik", label: "Yuridik shaxs" }
  ],
  speedLabel: "Ko'rib chiqish tezligi",
  speedOptions: [
    { value: "oddiy", label: "Oddiy (7 oy)", labelShort: "Oddiy" },
    { value: "tez", label: "Tezlashtirilgan (1.5 oy)", labelShort: "Tez" }
  ],
  expertCheckLabel: "Qo'shimcha ekspert tekshiruvi",
  expertCheckOptions: [
    { value: "ha", label: "Yoqilgan" },
    { value: "yoq", label: "O'chirilgan" }
  ],
  activityLabel: "Faoliyat turlari (ixtiyoriy)",
  activityPlaceholder: "Masalan: dizayn, qurilish...",
  submitButton: "Patentga buyurtma berish",
  submittingButton: "Yuborilmoqda...",
  successMessage: "✅ Buyurtma qabul qilindi!",
  tryAgainButton: "Qayta hisoblash",
  summaryTitle: "Xarajatlar tafsiloti",
  totalCostTitle: "Umumiy xarajat",
  currency: "so'm",
  classLabel: "klass",
  expertCheckLabelShort: "Ekspert+",
  totalCostNote: "Barcha bojlar qo'shilgan",
  error_brand: "Iltimos, brend nomini kiriting.",
  error_name: "Iltimos, ismingizni kiriting.",
  error_phone: "Iltimos, to'g'ri telefon raqamini kiriting.",
  privacyPolicyText: "Men Maxfiylik siyosati shartlarini qabul qilaman",
  error_privacy: "Siz maxfiylik siyosatini qabul qilishingiz kerak.",
  success_toast_title: "Muvaffaqiyatli!",
  success_toast_desc: "Sizning so'rovingiz qabul qilindi.",
  error_toast_title: "Xatolik!"
};

describe('TrademarkCalculator form submission', () => {
  beforeEach(() => {
    vi.mocked(global.fetch).mockClear();
  });

  it('enables expert check by default', () => {
    render(<TrademarkCalculator translations={mockTranslations} />);

    expect(screen.getByRole('button', { name: /Yoqilgan/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/Ekspert\+/i)).toBeInTheDocument();
  });

  it('allows form submission when all required fields including brand name are filled', async () => {
    render(<TrademarkCalculator translations={mockTranslations} />);

    // Get input fields
    const brandInput = screen.getByLabelText(/Brend nomi/i);
    const nameInput = screen.getByLabelText(/Ismingiz/i);
    const phoneInput = screen.getByLabelText(/Telefon raqamingiz/i);
    const privacyCheckbox = screen.getByRole('checkbox');
    const submitButton = screen.getByRole('button', { name: /Patentga buyurtma berish/i });

    // Fill the inputs
    fireEvent.change(brandInput, { target: { value: 'Apple' } });
    fireEvent.change(nameInput, { target: { value: 'John Doe' } });
    fireEvent.change(phoneInput, { target: { value: '+998901234567' } });
    
    // Check privacy policy
    fireEvent.click(privacyCheckbox);

    // Submit the form
    fireEvent.click(submitButton);

    // Assert fetch was called (form successfully validated and submitted)
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/submit-form', expect.any(Object));
      expect(screen.getByText(/✅ Buyurtma qabul qilindi!/i)).toBeInTheDocument();
    });
  }, 10_000);

  it('sends the classes picked from the AI suggestion with the lead', async () => {
    vi.mocked(global.fetch).mockImplementation((async (url: string) => ({
      ok: true,
      json: async () => (url === '/api/trademark-classes'
        ? { classes: [
          { number: 25, title: 'Kiyim', role: 'asosiy', reason: 'Kiyim', items: [] },
          { number: 35, title: 'Savdo', role: 'yordamchi', reason: 'Savdo', condition: 'Do‘kon bo‘lsa', items: [] },
        ] }
        : { success: true }),
    })) as any);
    render(<TrademarkCalculator translations={mockTranslations} />);
    fireEvent.change(screen.getByLabelText(/Faoliyat turlari \(ixtiyoriy\)/i), { target: { value: 'Kiyim tikamiz' } });
    fireEvent.click(screen.getByRole('button', { name: /AI mos sinflarni topsin/ }));
    fireEvent.click(await screen.findByRole('checkbox', { name: /35-sinf/ }));
    expect(screen.getByText('2 klass')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Brend nomi/i), { target: { value: 'Apple' } });
    fireEvent.change(screen.getByLabelText(/Ismingiz/i), { target: { value: 'John Doe' } });
    fireEvent.change(screen.getByLabelText(/Telefon raqamingiz/i), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('checkbox', { name: /Maxfiylik/ }));
    fireEvent.click(screen.getByRole('button', { name: /Patentga buyurtma berish/i }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledWith('/api/submit-form', expect.any(Object)));
    const [, init] = vi.mocked(global.fetch).mock.calls.find(([url]) => url === '/api/submit-form')!;
    expect(JSON.parse(init!.body as string).packageSummary).toContain('Tanlangan sinflar (AI tavsiya): 25, 35');
  }, 10_000);
});

// O'RQ-600 ilovasi, 12-band. BHM 440 000 so'm. Guvohnoma bosqichida b) va v) bojlari birga to'lanadi.
describe('state fees follow the law', () => {
  const BHM = 440_000;

  it.each([
    ['jismoniy', false, 1, 4, 1.2 + 0.4 + 1.2 + 4],
    ['jismoniy', false, 3, 4 + 2 * 0.5, 1.2 + 0.4 + 1.2 + 4 + 2 * 1],
    ['yuridik', true, 1, 6, 2.4 + 0.8 + 2.4 + 6],
    ['yuridik', true, 3, 6 + 2 * 1, 2.4 + 0.8 + 2.4 + 6 + 2 * 4],
  ])('%s shaxs (yuridik=%s), %i sinf', (_label, isYuridik, classCount, step1, step2) => {
    const fees = calculateFees({ isYuridik, classCount });
    expect(fees.step1StateTotal).toBeCloseTo(step1 * BHM, 0);
    expect(fees.step2Total).toBeCloseTo(step2 * BHM, 0);
  });
});
