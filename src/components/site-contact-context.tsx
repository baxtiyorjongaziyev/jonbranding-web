'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { DEFAULT_CONTACTS, type SiteContacts } from '@/lib/contacts';

const Contacts = createContext<SiteContacts>(DEFAULT_CONTACTS);

export function SiteContactProvider({ contacts, children }: { contacts: SiteContacts; children: ReactNode }) {
  return <Contacts.Provider value={contacts}>{children}</Contacts.Provider>;
}

export function useSiteContacts() {
  return useContext(Contacts);
}
