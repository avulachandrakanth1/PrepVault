import { createFederationConfig } from '../../tools/federation/base-config.mjs';

export default createFederationConfig({
  name: 'practice',
  exposes: { './routes': './apps/practice/src/app/practice.routes.ts' },
});
