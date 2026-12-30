import type { ReactNode } from 'react';
import { PortfolioNavigation } from '@/components/portfolio-navigation';
import '../../home.css';
import '@/styles/jon.css';

export default function PortfolioLayout({ children }: { children: ReactNode }) {
  return <PortfolioNavigation>{children}</PortfolioNavigation>;
}
