import { logoMotions, type LogoMotion } from './logo-motion-options';
import backgrounds from '@/data/logo-backgrounds.json';

import { logoSource, workLogos, type WorkLogo } from './approved-work-logos';
export type { LogoMotion, WorkLogo };
export { backgrounds as logoBackgrounds, workLogos };

export interface LogoAnimation {
  enabled?: boolean;
  motion?: string;
  division?: number;
  background?: string;
  url?: string;
  ratio?: number;
  original?: boolean;
}

export interface LogoLayout {
  src: string;
  viewport: WorkLogo[1];
  ratio: number;
  motion: LogoMotion;
  division: number;
  background: string;
}

/** A custom logo is a complete, isolated mark. Only the approved source
 * artwork uses the crop of its original portfolio image. */
export function logoLayout(slug: string, edit?: LogoAnimation | null): LogoLayout | null {
  if (edit?.enabled === false) return null;
  const base = Object.hasOwn(workLogos, slug) ? workLogos[slug] : undefined;
  const useUpload = edit?.enabled === true && (!edit.original || !base) && edit.url &&
    /^https:\/\/cdn\.sanity\.io\/images\/h6ymmj0v\/production\/[\w-]+\.(?:png|jpg|webp|svg)$/.test(edit.url);
  if (!base && !useUpload) return null;
  const motion = edit?.motion && Object.hasOwn(logoMotions, edit.motion)
    ? edit.motion as LogoMotion : base?.[3] ?? 'rise';
  const division = edit?.division && edit.division > 0 && edit.division < 100 ? edit.division : base?.[4] ?? 50;
  const background = edit?.background && /^#[a-fA-F0-9]{6}$/.test(edit.background)
    ? edit.background : base ? backgrounds[base[0]] : 'var(--at-bg)';
  if (useUpload && edit?.url) {
    const ratio = edit.ratio && edit.ratio > 0 && Number.isFinite(edit.ratio) ? edit.ratio : 1;
    return { src: edit.url, viewport: [0, 0, 100, 100], ratio, motion, division, background };
  }
  if (!base) return null;
  const [filename, viewport, ratio] = base;
  return { src: logoSource(filename), viewport, ratio, motion, division, background };
}
