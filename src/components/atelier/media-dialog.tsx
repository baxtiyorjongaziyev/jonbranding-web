'use client';

import type { ReactNode, RefObject } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  player: RefObject<HTMLDialogElement | null>;
  title: string;
  close: string;
  wide?: boolean;
  square?: boolean;
  round?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function MediaDialog({ player, title, close, wide, square, round, onClose, children }: Props) {
  return (
    <dialog
      ref={player}
      aria-label={title}
      className={cn('review-player', wide && 'review-player-wide', square && 'review-player-square', round && 'review-player-round')}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={onClose}
    >
      <div>
        <button type="button" onClick={() => player.current?.close()} aria-label={close}>
          <X size={22} aria-hidden="true" />
        </button>
        {children}
      </div>
    </dialog>
  );
}
