import type { FC, Ref } from 'react';
import { Phone } from 'lucide-react';
import { useSiteContacts } from '@/components/site-contact-context';
import { trackContactClick } from '@/lib/analytics';

interface Props {
  message: string;
  source: string;
  errorRef?: Ref<HTMLParagraphElement>;
}

/** The phone fallback works even when the request did not reach the server. */
export const EnquiryError: FC<Props> = ({ message, source, errorRef }) => {
  const contacts = useSiteContacts();
  return (
    <p
      role="alert"
      ref={errorRef}
      tabIndex={errorRef ? -1 : undefined}
      className="mb-1 scroll-mb-32 text-center text-sm leading-snug text-red-700"
    >
      <span className="block">{message}</span>
      <a
        href={contacts.phoneHref}
        className="inline-flex min-h-11 items-center justify-center gap-2 font-semibold text-[#1D4ED8] underline underline-offset-4"
        onClick={() => trackContactClick('phone', source)}
      >
        <Phone className="size-4" aria-hidden="true" />
        {contacts.phoneDisplay}
      </a>
    </p>
  );
};
