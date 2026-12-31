import type { Routes } from '@angular/router';
import { loadRemoteRoutes } from './load-remote-routes';
import { RemoteErrorPage } from './remote-error-page';

describe('loadRemoteRoutes', () => {
  it('returns the routes the remote exposes', async () => {
    const routes: Routes = [{ path: '', children: [] }];
    const loadModule = vi.fn().mockResolvedValue({ routes });

    expect(await loadRemoteRoutes('notes', loadModule)).toBe(routes);
    expect(loadModule).toHaveBeenCalledWith('notes', './routes');
  });

  it('returns the error page when the remote cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const loadModule = vi.fn().mockRejectedValue(new Error('offline'));

    const [route] = await loadRemoteRoutes('notes', loadModule);
    expect(route.component).toBe(RemoteErrorPage);
  });
});
