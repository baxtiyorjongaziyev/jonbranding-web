'use client';

import { useState } from 'react';
import { Check, Copy, Printer, RotateCcw } from 'lucide-react';
import { getSalesContent, type ServiceId } from '@/lib/sales-content';
import { productBookQuote, payable, priceNumber } from '@/lib/sales-content/quote';
import uz from '@/locales/uz.json';

const catalog = getSalesContent('uz');
const services = catalog.serviceGroups.flatMap((group) => group.items);

function money(value: number) {
  return value.toLocaleString('uz-UZ') + ' ' + catalog.ui.currency;
}

export default function KpBuilderClient() {
  const [client, setClient] = useState('');
  const [qty, setQty] = useState<Partial<Record<ServiceId, number>>>({ logo: 1 });
  const [full, setFull] = useState(false);
  const [copied, setCopied] = useState(false);
  const quote = productBookQuote(services, catalog.packages, qty, 0, null);
  const pack = quote.appliedPackage;
  const total = payable(quote, full);
  const selected = services.filter((s) => qty[s.id]);
  const items = selected.map(
    (s) => '• ' + s.name + ' × ' + qty[s.id] + ' — ' + money(priceNumber(s.price) * (qty[s.id] ?? 0))
  );
  const proposal = [
    'JONBRANDING — TIJORAT TAKLIFI',
    client ? 'Mijoz: ' + client : '',
    ...items,
    pack?.name,
    uz.pricingPolicy.fromLabel + ' — ' + money(quote.subtotal),
    uz.pricingPolicy.save + ' — ' + money(quote.subtotal - total),
    uz.productBook.total + ' — ' + (quote.estimate ? uz.productBook.estimate + ' ' : '') + money(total),
    full && !pack ? uz.productBook.prepay : uz.pricingPolicy.payment,
    uz.pricingPolicy.terms,
  ]
    .filter(Boolean)
    .join('\n');

  const copy = async () => {
    await navigator.clipboard.writeText(proposal);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <main className="min-h-screen bg-white text-neutral-950 print:bg-white">
      <header className="border-b border-neutral-200 px-5 py-4 print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-600">JonBranding Admin</p>
            <h1 className="text-xl font-black">KP / Invoice Builder</h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setQty({});
                setFull(false);
                setClient('');
              }}
              aria-label="Tozalash"
              title="Tozalash"
              className="grid size-10 place-items-center border border-neutral-300 hover:bg-neutral-100"
            >
              <RotateCcw size={17} />
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 bg-neutral-950 px-4 text-sm font-bold text-white"
            >
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? 'Nusxalandi' : 'Nusxalash'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Chop etish"
              title="Chop etish"
              className="grid size-10 place-items-center bg-blue-600 text-white"
            >
              <Printer size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,.8fr)] print:block print:max-w-none print:p-0">
        <section className="space-y-8 print:hidden" aria-label="KP sozlamalari">
          <label className="block">
            <span className="mb-2 block text-sm font-bold">Mijoz / kompaniya</span>
            <input
              value={client}
              onChange={(event) => setClient(event.target.value)}
              placeholder="Masalan: RashMilk"
              className="h-12 w-full border border-neutral-300 px-4 outline-none focus:border-blue-600"
            />
          </label>

          <fieldset>
            <legend className="mb-3 font-bold">{uz.productBook.packages}</legend>
            <div className="grid grid-cols-2 gap-2">
              {catalog.packages.map((pkg) => (
                <button
                  type="button"
                  className="min-h-12 border p-3"
                  key={pkg.id}
                  aria-pressed={pack?.id === pkg.id}
                  onClick={() => {
                    setFull(false);
                    setQty({ ...pkg.services });
                  }}
                >
                  {pkg.name}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-bold">{uz.productBook.services}</legend>
            {services.map((s) => (
              <label key={s.id} className="flex min-h-14 items-center justify-between gap-4 border-t">
                <span>
                  {s.name} · {s.price}
                </span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="w-16 border p-2"
                  value={qty[s.id] ?? 0}
                  onChange={(e) =>
                    setQty({ ...qty, [s.id]: Math.min(100, Math.max(0, Math.floor(e.target.valueAsNumber || 0))) })
                  }
                />
              </label>
            ))}
          </fieldset>
          {!pack && (
            <label>
              <input type="checkbox" checked={full} onChange={(e) => setFull(e.target.checked)} />{' '}
              {uz.productBook.prepay}
            </label>
          )}
        </section>
        <section className="border border-neutral-300 p-6">
          <p className="mb-4">{new Date().toLocaleDateString('uz-UZ')}</p>
          <div className="whitespace-pre-line leading-8">{proposal}</div>
        </section>
      </div>
    </main>
  );
}
