'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

export default function DraggableMobilePanel({ children, className }: { children: ReactNode; className: string }) {
  return (
    <motion.div
      data-mobile-quick-actions=""
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 340, damping: 32 }}
      drag="y"
      dragConstraints={{ top: 0, bottom: 0 }}
      dragElastic={{ top: 0.05, bottom: 0.5 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
