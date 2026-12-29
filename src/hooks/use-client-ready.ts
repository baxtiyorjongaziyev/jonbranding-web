'use client';

import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const ready = () => true;
const pending = () => false;

// Each streamed section can paint before its own event handlers are attached.
// Use its hydration snapshot, not a timer or a page-wide load event.
export function useClientReady() {
  return useSyncExternalStore(subscribe, ready, pending);
}
