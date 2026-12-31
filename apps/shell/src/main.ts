import { initFederation } from '@angular-architects/native-federation';

// Federation must be ready before any Angular code loads, so the app itself is imported afterwards.
// A remote that is down is only logged here. The router shows the error page when it is opened.
initFederation('/federation.manifest.json', { hostRemoteEntry: { url: '/remoteEntry.json' } })
  .catch((error: unknown) => console.error('Micro frontends are not available', error))
  .then(() => import('./bootstrap'))
  .catch((error: unknown) => console.error(error));
