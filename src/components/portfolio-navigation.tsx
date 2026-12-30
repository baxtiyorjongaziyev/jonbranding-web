'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';

interface Visit {
  slug: string;
  query: string;
}

interface Navigation {
  visit: Visit | null;
  remember: (visit: Visit) => void;
}

const Context = createContext<Navigation | null>(null);

// Keep list state inside this portfolio visit. Direct links, other tabs and
// server-rendered case pages all use the default portfolio URL.
export function PortfolioNavigation({ children }: { children: ReactNode }) {
  const [visit, remember] = useState<Visit | null>(null);
  return <Context.Provider value={{ visit, remember }}>{children}</Context.Provider>;
}

export function usePortfolioNavigation() {
  return useContext(Context);
}
