// Keep the draft in memory while the lazy chat bundle loads. Never send it automatically.
let pending = '';

export function openOishaDraft(text: string) {
  pending = text;
  window.dispatchEvent(new CustomEvent('toggleOisha'));
}

export function takeOishaDraft() {
  const draft = pending;
  pending = '';
  return draft;
}
