import { expect, it, vi } from 'vitest';
import { runSmoke } from '../../scripts/post-deploy-smoke.mjs';

const check = [{ path: '/llms.txt', mustInclude: 'jonbranding' }];
const releaseText = 'JonBranding\ncurrent\n';
const options = { releaseText, delays: [0, 0] };

it('waits for the public asset to match the current release after an edge rollout', async () => {
  const fetcher = vi.fn()
    .mockResolvedValueOnce(new Response('', { status: 404 }))
    .mockResolvedValueOnce(new Response('JonBranding previous'))
    .mockResolvedValueOnce(new Response(releaseText));
  const report = await runSmoke(check, fetcher, options);
  expect(report.failed).toBe(0);
  expect(report.results[0]).toMatchObject({ ok: true, status: 200, attempts: 3 });
  expect(fetcher).toHaveBeenCalledTimes(3);
  expect(new Set(fetcher.mock.calls.map(call => call[0])).size).toBe(1);
});

it.each([200, 404])('fails the release when the new asset never arrives (HTTP %i)', async status => {
  const fetcher = vi.fn(async () => new Response('JonBranding previous', { status }));
  const report = await runSmoke(check, fetcher, options);
  expect(report.failed).toBe(1);
  expect(fetcher).toHaveBeenCalledTimes(3);
  expect(report.results[0]).toMatchObject({ ok: false, status });
});

it('does not retry other missing pages or mask server errors', async () => {
  const fetcher = vi.fn(async () => new Response('', { status: 500 }));
  const report = await runSmoke([...check, { path: '/uz', mustInclude: '<html' }], fetcher, options);
  expect(report.failed).toBe(2);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
