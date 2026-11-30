import fs from 'fs';
import path from 'path';
export function loadState(file) {
    try {
        const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (raw && typeof raw === 'object' && raw.processed)
            return raw;
    }
    catch {
        // fayl yo'q yoki buzilgan — bo'sh holatdan boshlaymiz
    }
    return { processed: {} };
}
export function saveState(file, state) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state, null, 2));
    fs.renameSync(tmp, file);
}
/** `failed` postlar keyingi kuni qayta uriniladi; qolganlari — yo'q. */
export function isDone(state, key) {
    const e = state.processed[key];
    return Boolean(e && e.status !== 'failed');
}
