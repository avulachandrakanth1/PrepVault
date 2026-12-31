import { ChangeDetectionStrategy, Component } from '@angular/core';
import { StatusMessage } from '@prepvault/frontend-ui';

@Component({
  selector: 'pv-notes-page',
  imports: [StatusMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Notes</h1>
    <pv-status-message
      icon="notes"
      heading="No notes yet"
      text="Your interview notes will be kept here. Writing notes is coming soon."
    />
  `,
})
export class NotesPage {}
