import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import TrademarkCalculator from './trademark-calculator';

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

  it('waits for a successful phone form before requesting advice, and never forwards the phone to AI', async () => {
    vi.mocked(global.fetch)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => ({ classes: [] }) } as Response);
    render(<TrademarkCalculator translations={mockTranslations} />);
    fireEvent.change(screen.getByRole('textbox', { name: /Faoliyat turlari/i }), { target: { value: 'Non ishlab chiqaramiz' } });
    expect(screen.queryByRole('button', { name: /Mos sinflarni tavsiya qilish/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Brend nomi/i), { target: { value: 'Sinov' } });
    fireEvent.change(screen.getByLabelText(/Ismingiz/i), { target: { value: 'Test Mijoz' } });
    fireEvent.change(screen.getByLabelText(/Telefon raqamingiz/i), { target: { value: '+998xx1234567' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Patentga buyurtma berish/i }));
    await screen.findByText(mockTranslations.error_phone);
    expect(global.fetch).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Telefon raqamingiz/i), { target: { value: '+998901234567' } });
    fireEvent.click(screen.getByRole('button', { name: /Patentga buyurtma berish/i }));
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
    expect(vi.mocked(global.fetch).mock.calls.map(([url]) => url)).toEqual(['/api/submit-form', '/api/trademark-classes']);
    expect(JSON.parse(String(vi.mocked(global.fetch).mock.calls[1][1]?.body))).toEqual({
      industry: 'Non ishlab chiqaramiz', lang: 'uz',
    });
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
});
