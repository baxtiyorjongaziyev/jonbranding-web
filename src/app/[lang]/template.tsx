'use client';

import { motion } from 'framer-motion';
import { useSyncExternalStore, type ReactNode } from 'react';

// A full document must paint before hydration. Only animate client-side navigations.
const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export default function Template({ children }: { children: ReactNode }) {
  const clientRender = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  return (
    <motion.div
      initial={clientRender ? { opacity: 0, y: 6 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
