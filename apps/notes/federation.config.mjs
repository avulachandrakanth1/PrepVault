import { createFederationConfig } from '../../tools/federation/base-config.mjs';

export default createFederationConfig({
  name: 'notes',
  exposes: { './routes': './apps/notes/src/app/notes.routes.ts' },
});
