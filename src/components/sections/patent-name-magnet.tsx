import type { FC } from 'react';
import LeadMagnet, { type MagnetPlacement } from '@/components/sections/lead-magnet';
import copy from '@/locales/resources/patent-check.json';

export const PATENT_MAGNET_SOURCE = 'magnet_patent_check';

type Props = MagnetPlacement & {
  /** Sahifada 7 qadamli nom sinovi ham bor: uning PDF'i ham shu raqam evaziga ochiladi. */
  withNaming?: boolean;
};

/** "Nomingiz patentdan o'tadimi?" chek-listi: ism va telefon raqami evaziga PDF. */
const PatentNameMagnet: FC<Props> = ({ withNaming = false, ...place }) => {
  const text = copy[place.lang];
  return (
    <LeadMagnet
      {...place}
      text={text}
      anchor="patent-chek-list"
      file="nom-patent"
      crm={{
        source: PATENT_MAGNET_SOURCE,
        role: 'Patent: nom tekshiruvi',
        serviceKey: 'patent',
        // Sotuvchi bir qarashda ko'rsin: bu tayyor buyurtma emas, chek-list olgan odam.
        pdfSummary: 'Chek-list oldi: “Nomingiz patentdan o‘tadimi?” (PDF)',
        callSummary: 'Chek-listdan keyin 20 daqiqalik bepul suhbat so‘radi. Qo‘ng‘iroq kutyapti.',
      }}
      extra={withNaming ? { file: 'neyming', note: text.form.naming, download: text.done.naming, label: 'naming' } : undefined}
    />
  );
};

export default PatentNameMagnet;
