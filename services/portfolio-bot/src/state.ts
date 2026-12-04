import fs from 'fs';
import path from 'path';

/**
 * Kunlik job holati — qaysi kanal postlari allaqachon ishlanganini saqlaydi.
 * Sanity'dagi `portfolioDocId` dedup bilan birga ikkinchi himoya qatlami:
 * holat fayli o'chib ketsa ham Sanity ikki marta keys yaratmaydi.
 */
export interface ProcessedEntry {
  status: 'published' | 'skipped' | 'failed';
  title?: string;
  sanityId?: string;
  reason?: string;
  at: string;
}

export interface DailyState {
  processed: Record<string, ProcessedEntry>;
}

export function loadState(file: string): DailyState {
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (raw && typeof raw === 'object' && raw.processed) return raw as DailyState;
  } catch {
    // fayl yo'q yoki buzilgan — bo'sh holatdan boshlaymiz
  }
  return { processed: {} };
}

export function saveState(file: string, state: DailyState): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
  fs.renameSync(tmp, file);
}

/** `failed` postlar keyingi kuni qayta uriniladi; qolganlari — yo'q. */
export function isDone(state: DailyState, key: string): boolean {
  const e = state.processed[key];
  return Boolean(e && e.status !== 'failed');
}
