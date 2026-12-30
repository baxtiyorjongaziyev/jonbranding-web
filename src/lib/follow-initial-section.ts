// The browser can resolve a fragment while its streamed section is still
// hidden. Align it after the section mounts and its layout settles.
export function followInitialSection(selector: string) {
  const hash = window.location.hash;
  const root = document.querySelector(selector);
  if (!hash || !root || typeof ResizeObserver === 'undefined') return;
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  if (navigation?.type === 'back_forward') return;

  const controller = new AbortController();
  let frame = 0;
  function align() {
    frame = 0;
    const target = document.getElementById(hash.slice(1));
    if (!target || !root?.contains(target) || location.hash !== hash) return;
    const rect = target.getBoundingClientRect();
    if (rect.width && (!window.scrollY || rect.top < 60 || rect.top > window.innerHeight / 3)) {
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  const schedule = () => { frame ||= requestAnimationFrame(align); };
  const dimensions = new ResizeObserver(schedule);
  const sections = new MutationObserver(schedule);
  function stop() {
    controller.abort();
    dimensions.disconnect();
    sections.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timeout);
  }
  const timeout = window.setTimeout(stop, 5000);
  dimensions.observe(root);
  sections.observe(root, { childList: true, subtree: true });
  for (const event of ['pointerdown', 'touchstart', 'keydown', 'wheel', 'hashchange', 'pagehide']) {
    window.addEventListener(event, stop, { passive: true, signal: controller.signal });
  }
  schedule();
  return stop;
}
