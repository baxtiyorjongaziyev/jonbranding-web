// Ish muddatini matnga qo'lda yozmaslik uchun: qiymat faqat narxlar sahifasi manbasidan olinadi.
import { getSalesContent, type ServiceId } from './index';

/** Bitta xizmat muddati shu tilda: "7 kun", "7 days". */
export function serviceDuration(lang: string, id: ServiceId): string {
  const services = getSalesContent(lang).serviceGroups.flatMap((group) => group.items);
  const duration = services.find((service) => service.id === id)?.duration;
  if (!duration) throw new Error(`Rasmiy muddat topilmadi: ${id}`);
  return duration;
}

/** Eng qisqa paketdan eng uzunigacha: "20–45 kun". Muddati brifdan keyin aniqlanadigani hisobga kirmaydi. */
export function packageDurationRange(lang: string): string {
  const durations = getSalesContent(lang).packages.map((item) => item.duration).filter((text) => /\d/.test(text));
  const days = durations.flatMap((text) => (text.match(/\d+/g) ?? []).map(Number));
  return durations[0].replace(/\d+–\d+/, `${Math.min(...days)}–${Math.max(...days)}`);
}
