import type { Routes } from '@angular/router';
import { PracticePage } from './practice-page';

/** The only thing this app exposes to the shell. */
export const routes: Routes = [
  { path: '', component: PracticePage, title: 'Practice | PrepVault' },
];
