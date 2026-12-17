'use client';

export default function Request({ service, label }: { service: string; label: string }) {
  return (
    <button
      type="button"
      className="rounded-full bg-[#2554FF] px-7 py-4 font-semibold text-white hover:bg-[#1D4ED8]"
      onClick={() => window.dispatchEvent(new CustomEvent('openContactModal', {
        detail: { service, source: 'website_development', intent: 'project', ctaText: label },
      }))}
    >
      {label}
    </button>
  );
}
