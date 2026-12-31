import { ChangeDetectionStrategy, Component } from '@angular/core';
import { StatusMessage } from '@prepvault/web-ui';

@Component({
  selector: 'pv-tracker-page',
  imports: [StatusMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Tracker</h1>
    <pv-status-message
      icon="tracker"
      heading="Nothing to track yet"
      text="Your progress and job applications will be kept here. They are coming soon."
    />
  `,
})
export class TrackerPage {}
