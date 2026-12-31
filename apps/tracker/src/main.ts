import { initFederation } from '@angular-architects/native-federation';

// Used only when this app runs alone during development. In production the shell loads the routes.
initFederation({})
  .then(() => import('./bootstrap'))
  .catch((error: unknown) => console.error(error));
