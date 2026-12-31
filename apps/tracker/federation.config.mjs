import { createFederationConfig } from '../../tools/federation/base-config.mjs';

export default createFederationConfig({
  name: 'tracker',
  exposes: { './routes': './apps/tracker/src/app/tracker.routes.ts' },
});
