/**
 * Sahifa yuklanayotgandagi ekran.
 * Ichki bo‘limlar o‘z loading.tsx faylidan shu komponentni chiqaradi.
 * [lang] darajasida qo‘yilsa, bosh sahifa matni React skriptini kutib qoladi.
 *
 * Atelier palitrasida: qog'oz foni (#F4F5F7) va siyoh rangi (#0E1015).
 * Logo asta-sekin ko'rinadi, ostida ingichka progress chizig'i yuradi.
 * Matn yo'q — til tanlangan sahifadan oldin ishga tushadi.
 */
import Image from 'next/image';

export default function Loading() {
  return (
    <div
      className="flex min-h-screen items-center justify-center bg-white"
      style={{ background: '#FFFFFF' }}
      role="status"
      aria-label="Yuklanmoqda"
    >
      <div className="flex flex-col items-center gap-6">
        <Image
          src="/assets/logos/logo-black.svg"
          alt="Jon Branding"
          width={149}
          height={24}
          loading="eager"
          fetchPriority="high"
          unoptimized
          className="jb-load-logo h-6 w-auto sm:h-7"
        />
        <div className="jb-load-track">
          <div className="jb-load-bar" />
        </div>
      </div>

      <style>{`
        .jb-load-logo {
          opacity: 0;
          animation: jb-fade 900ms ease-out forwards;
        }
        .jb-load-track {
          width: 120px;
          height: 1px;
          overflow: hidden;
          background: rgba(10, 11, 14, 0.12);
        }
        .jb-load-bar {
          width: 40%;
          height: 100%;
          background: #2554FF;
          animation: jb-sweep 1.15s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes jb-fade {
          to { opacity: 1; }
        }
        @keyframes jb-sweep {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(300%); }
        }
        @media (prefers-reduced-motion: reduce) {
          .jb-load-logo { opacity: 1; animation: none; }
          .jb-load-bar  { animation: none; width: 100%; opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
