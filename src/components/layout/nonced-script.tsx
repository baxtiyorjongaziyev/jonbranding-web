'use client';

import Script, { type ScriptProps } from 'next/script';

/**
 * `next/script` inline skriptni brauzerda `createElement` bilan yaratadi. Qat'iy CSP
 * (`'strict-dynamic'`) bunday inline skriptga faqat nonce bilan ruxsat beradi. Sahifalar
 * statik/ISR, nonce'ni edge worker HTML'ga qo'yadi — shuning uchun uni DOM'dan o'qiymiz.
 * Nonce yo'q muhitda (dev, Vercel) oddiy `Script` kabi ishlaydi.
 */
export default function NoncedScript(props: ScriptProps) {
  const nonce =
    typeof document === 'undefined'
      ? undefined
      : document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce || undefined;
  return <Script {...props} nonce={props.nonce ?? nonce} />;
}
