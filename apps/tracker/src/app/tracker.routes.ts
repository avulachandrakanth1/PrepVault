import type { Routes } from '@angular/router';
import { TrackerPage } from './tracker-page';

/** The only thing this app exposes to the shell. */
export const routes: Routes = [{ path: '', component: TrackerPage, title: 'Tracker | PrepVault' }];
