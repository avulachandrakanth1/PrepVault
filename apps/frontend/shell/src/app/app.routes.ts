import type { Routes } from '@angular/router';
import { NotFoundPage } from './not-found/not-found-page';
import { loadRemoteRoutes } from './remotes/load-remote-routes';

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'notes' },
  { path: 'notes', loadChildren: () => loadRemoteRoutes('notes') },
  { path: '**', component: NotFoundPage, title: 'Page not found | PrepVault' },
];
