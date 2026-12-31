import type { Routes } from '@angular/router';
import { NotesPage } from './notes-page';

/** The only thing this app exposes to the shell. */
export const routes: Routes = [{ path: '', component: NotesPage, title: 'Notes | PrepVault' }];
