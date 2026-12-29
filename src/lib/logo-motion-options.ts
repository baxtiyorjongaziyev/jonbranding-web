export const logoMotions = {
  "rise": "Pastdan kirish",
  "lift": "Ko‘tarilish",
  "turn": "Burilish",
  "fold": "Ikki tomondan ochilish",
  "roll": "Dumalab kirish",
  "sweep": "Yon tomondan",
  "scan": "Yuqoridan tushish",
  "bloom": "Markazdan ochilish",
  "pages": "Varaqlar",
  "bloom-x": "Markazdan yon tomonga",
  "lift-x": "Ko‘tarilib ajralish"
} as const;

export type LogoMotion = keyof typeof logoMotions;
