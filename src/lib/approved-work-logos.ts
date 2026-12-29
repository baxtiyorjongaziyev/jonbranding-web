import type { LogoMotion } from './logo-motion-options';
import type backgrounds from '@/data/logo-backgrounds.json';

// Coordinates are percentages of each project's published artwork. Keep these
// explicit so a packaging-only commission never inherits an unrelated logo.
export type WorkLogo = readonly [
  filename: keyof typeof backgrounds, viewport: [number, number, number, number],
  ratio: number, motion: LogoMotion, division: number,
];

// Page 15 of the public Fadak Market brandbook. Reuse the original source.
export function logoSource(filename: WorkLogo[0]): string {
  return filename === 'fadak-market.jpg'
    ? 'https://cdn.sanity.io/images/h6ymmj0v/production/5c6f81b015c37054109584c009e28cc38aab61fd-1920x1080.jpg'
    : '/images/work-logos/' + filename;
}

export const workLogos: Readonly<Partial<Record<string, WorkLogo>>> = {
  'fadak-market': ['fadak-market.jpg', [58, 29, 35, 15.5], 4.0143, 'sweep', 55],
  'yasnur-supermarket': ['yasnur.webp', [25, 33, 51, 33], 2.7475, 'roll', 20],
  'evolur': ['evolur.webp', [23, 27, 54, 45], 2.1333, 'rise', 60],
  'asl-kids': ['asl-kids.webp', [30, 22, 46, 56], 1.1618, 'lift', 58],
  'rubi-gold': ['rubi-gold.webp', [34, 38, 32, 24], 2.3671, 'turn', 40],
  'master-mould-logotip': ['master-mould.webp', [32, 16, 36, 23], 2.2138, 'fold', 44],
  'marka-one': ['marka-one.webp', [24, 32, 52, 37], 2.4985, 'turn', 38],
  'beyaz': ['beyaz.webp', [21, 40, 58, 20], 2.9, 'fold', 24],
  'tomaris': ['tomaris.webp', [21, 39, 58, 43], 2.3979, 'sweep', 33],
  'macsfera': ['macsfera.webp', [27, 35, 46, 30], 2.7221, 'scan', 28],
  'mercato': ['mercato.webp', [6, 13, 39, 32], 2.1697, 'rise', 45],
  'diletta': ['diletta.webp', [0, 0, 100, 100], 1.7778, 'lift', 54],
  'parfino': ['parfino.webp', [0, 0, 100, 100], 1.7778, 'sweep', 50],
  'muborak': ['muborak.svg', [10, 13, 80, 74], 1.0811, 'bloom', 57],
  'arfadel': ['arfadel.svg', [0, 0, 100, 100], 4.4839, 'fold', 24],
  'enros': ['enros.svg', [41, 9, 18, 14], 2.1326, 'sweep', 27],
  'geonest': ['geonest.webp', [27, 22, 46, 56], 1.4624, 'bloom', 57],
  'sarmilk': ['sarmilk.webp', [30, 26, 40, 48], 1.4815, 'lift', 54],
  'feel-it': ['feel-it.webp', [22, 61, 56, 30], 3.3185, 'scan', 29],
  'yasira': ['yasira.webp', [0, 0, 100, 100], 0.8003, 'rise', 60],
  'shirona': ['shirona.svg', [0, 0, 100, 100], 3.0638, 'rise', 74],
  'savod': ['savod.svg', [0, 0, 100, 100], 2.3677, 'pages', 50],
  'perfona-logotip-va-brending': ['perfona.webp', [18, 29, 63, 41], 2.7317, 'turn', 31],
  'petron-polymer-brendini-yaratish': ['petron-polymer.webp', [27, 31, 46, 39], 2.0998, 'turn', 39],
  'r-studio-brend-logotipi': ['r-studio.webp', [29, 30, 42, 40], 1.4851, 'sweep', 50],
  'fidda-by-sevara-kumush-brendi': ['fidda.webp', [36, 32, 28, 19], 2.6199, 'bloom-x', 31],
  'velzo-brend-tizimi': ['velzo.webp', [27, 31, 46, 39], 2.0969, 'turn', 43],
  'den-aroma-brend-transformatsiyasi': ['den-aroma.webp', [37, 36, 26, 29], 1.5939, 'rise', 49],
  'jafiko-light-brend-identifikatsiyasi': ['jafiko-light.webp', [20, 33, 60, 34], 3.1373, 'lift-x', 19],
  'boyarin': ['boyarin.webp', [27, 25, 46, 50], 1.6356, 'lift', 62],
  'prime-fit-brend-identikasi': ['prime-fit.webp', [14, 25, 19, 28], 1.2063, 'pages', 50],
  'bodomchi-brend-aydentikasi': ['bodomchi.webp', [35, 25, 30, 50], 1.0726, 'bloom', 54],
  'rutera-brending-va-patent': ['rutera.webp', [31, 35, 38, 30], 2.2519, 'fold', 35],
  'sofmir-mebel-aksessuarlari-brendingi': ['sofmir.webp', [19, 35, 62, 30], 3.6741, 'fold', 26],
  'bekmarket-zayyan-naming-branding': ['zayyan.webp', [21, 35, 58, 30], 3.437, 'fold', 22],
};
