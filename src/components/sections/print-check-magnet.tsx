import type { FC } from 'react';
import LeadMagnet, { type MagnetPlacement } from '@/components/sections/lead-magnet';
import copy from '@/locales/resources/print-check.json';

export const PRINT_MAGNET_SOURCE = 'magnet_print_check';

/** "Bosmaxonaga berishdan oldin" chek-listi: qadoq sahifasida va qadoq maqolalari ichida, ism va telefon raqami evaziga PDF. */
const PrintCheckMagnet: FC<MagnetPlacement> = (place) => (
  <LeadMagnet
    {...place}
    text={copy[place.lang]}
    section="printCheck"
    anchor="bosmaxona-chek-list"
    file="bosmaxona"
    crm={{
      source: PRINT_MAGNET_SOURCE,
      role: 'Qadoq: bosmadan oldingi tekshiruv',
      serviceKey: 'packaging',
      pdfSummary: 'Chek-list oldi: “Bosmaxonaga berishdan oldin” (PDF)',
      callSummary: 'Bosma chek-listidan keyin 20 daqiqalik bepul suhbat so‘radi. Qo‘ng‘iroq kutyapti.',
    }}
  />
);

export default PrintCheckMagnet;
