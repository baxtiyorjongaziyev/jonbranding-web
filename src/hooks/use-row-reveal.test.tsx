import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useRowReveal } from './use-row-reveal';

function Rows() {
  const ref = useRowReveal(24, 80);
  return <div ref={ref}><button><span>First</span></button><button>Second</button></div>;
}

const original = Object.getOwnPropertyDescriptor(Element.prototype, 'animate');
afterEach(() => {
  vi.unstubAllGlobals();
  if (original) Object.defineProperty(Element.prototype, 'animate', original);
  else Reflect.deleteProperty(Element.prototype, 'animate');
});

function setup(reduced = false) {
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ cancel }));
  Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate });
  vi.stubGlobal('matchMedia', () => Object.assign(new EventTarget(), { matches: reduced }));
  const observe = vi.fn();
  const disconnect = vi.fn();
  let intersect!: (visible: boolean) => void;
  vi.stubGlobal('IntersectionObserver', class {
    observe = observe;
    disconnect = disconnect;
    constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
      intersect = isIntersecting => callback([{ isIntersecting }]);
    }
  });
  const { unmount } = render(<Rows />);
  return { observe, disconnect, intersect, animate, cancel, unmount };
}

it('reveals only the direct rows on first intersection and cancels on keyboard focus', () => {
  const { observe, intersect, animate, cancel, disconnect } = setup();
  const [first, second] = screen.getAllByRole('button');
  expect(observe).toHaveBeenCalledWith(first.parentElement);
  intersect(false);
  expect(animate).not.toHaveBeenCalled();
  intersect(true);
  expect(disconnect).toHaveBeenCalledOnce();
  expect(animate.mock.contexts).toEqual([first, second]);
  expect(animate).toHaveBeenNthCalledWith(1, expect.any(Array), expect.objectContaining({ duration: 500, delay: 0 }));
  expect(animate).toHaveBeenNthCalledWith(2, expect.any(Array), expect.objectContaining({ delay: 80 }));
  second.focus();
  expect(cancel).toHaveBeenCalledTimes(2);
});

it('disconnects on unmount before the list enters the viewport', () => {
  const { disconnect, unmount } = setup();
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});

it('leaves rows visible without observing them when reduced motion is requested', () => {
  const { observe, animate } = setup(true);
  expect(observe).not.toHaveBeenCalled();
  expect(animate).not.toHaveBeenCalled();
  expect(screen.getByText('First')).toBeVisible();
});
