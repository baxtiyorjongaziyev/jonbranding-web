import { defineCliConfig } from 'sanity/cli';

// `npx sanity documents create ... --missing` shu loyihaga yozadi (docs/SANITY-SAYT.md).
export default defineCliConfig({ api: { projectId: 'h6ymmj0v', dataset: 'production' } });
