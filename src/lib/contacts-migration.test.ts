// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_CONTACTS } from './contacts';

const client = vi.hoisted(() => ({
  fetch: vi.fn(),
  createIfNotExists: vi.fn(),
}));
vi.mock('@sanity/client', () => ({ createClient: () => client }));

const argv = process.argv;
async function run(write: boolean, ids: string[] = []) {
  process.argv = write ? [...argv, '--write'] : argv;
  client.fetch.mockResolvedValue(ids);
  client.createIfNotExists.mockResolvedValue({ _id: 'siteSettings' });
  await import('../../scripts/migrate-settings-to-sanity.mts');
}

describe('one-time public contact setup', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('SANITY_TOKEN', 'test-only');
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    process.argv = argv;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    vi.clearAllMocks();
  });

  it('checks only document IDs and keeps values out of dry-run output', async () => {
    await run(false);
    expect(client.fetch).toHaveBeenCalledWith('*[_id in $ids]._id', {
      ids: ['siteSettings', 'drafts.siteSettings'],
    });
    expect(client.createIfNotExists).not.toHaveBeenCalled();
    const lines = JSON.stringify(vi.mocked(console.log).mock.calls);
    for (const value of Object.values(DEFAULT_CONTACTS)) expect(lines).not.toContain(value);
  });

  it.each(['siteSettings', 'drafts.siteSettings'])('preserves existing %s', async id => {
    await run(true, [id]);
    expect(client.createIfNotExists).not.toHaveBeenCalled();
  });

  it('cannot write without a configured token', async () => {
    vi.stubEnv('SANITY_TOKEN', undefined);
    await expect(run(true)).rejects.toThrow('SANITY_TOKEN');
    expect(client.createIfNotExists).not.toHaveBeenCalled();
  });

  it('initializes all five defaults only for an empty site', async () => {
    await run(true);
    expect(client.createIfNotExists).toHaveBeenCalledExactlyOnceWith({
      _id: 'siteSettings', _type: 'siteSettings', phone: DEFAULT_CONTACTS.phoneE164,
      telegramPersonal: DEFAULT_CONTACTS.telegramContactUrl,
      telegramChannel: DEFAULT_CONTACTS.telegramChannelUrl,
      instagram: DEFAULT_CONTACTS.instagramUrl, linkedin: DEFAULT_CONTACTS.linkedinUrl,
    });
  });
});
