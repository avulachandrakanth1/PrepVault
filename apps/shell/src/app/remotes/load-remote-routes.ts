import { loadRemoteModule } from '@angular-architects/native-federation';
import type { Routes } from '@angular/router';
import { RemoteErrorPage } from './remote-error-page';

export type RemoteName = 'notes' | 'practice' | 'tracker';
type LoadModule = (remote: string, exposed: string) => Promise<{ routes: Routes }>;

const ERROR_ROUTES: Routes = [
  { path: '**', component: RemoteErrorPage, title: 'Could not load | PrepVault' },
];

/** Loads a remote's routes. If that fails, the user gets an error page instead of a blank one. */
export async function loadRemoteRoutes(
  remote: RemoteName,
  loadModule: LoadModule = loadRemoteModule,
): Promise<Routes> {
  try {
    return (await loadModule(remote, './routes')).routes;
  } catch (error) {
    console.error(`Could not load the "${remote}" micro frontend`, error);
    return ERROR_ROUTES;
  }
}
