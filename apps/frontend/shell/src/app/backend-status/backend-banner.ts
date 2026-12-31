import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatProgressBar } from '@angular/material/progress-bar';
import { BackendStatus } from './backend-status';

/** The live region is always in the page, so screen readers announce text that appears in it. */
@Component({
  selector: 'pv-backend-banner',
  imports: [MatButton, MatProgressBar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status">
      @switch (status.state()) {
        @case ('starting') {
          <div class="banner">
            <p>
              <strong>The server is starting.</strong> It sleeps when nobody is using it, and waking
              it can take two minutes.
            </p>
            <mat-progress-bar mode="indeterminate" aria-label="Server is starting" />
          </div>
        }
        @case ('unreachable') {
          <div class="banner">
            <p>
              <strong>The server did not start.</strong> Check your internet connection, then try
              again.
            </p>
            <button matButton="filled" type="button" (click)="status.connect()">Try again</button>
          </div>
        }
      }
    </div>
  `,
  styles: `
    .banner {
      display: grid;
      justify-items: start;
      gap: 0.75rem;
      margin-block-end: 1.5rem;
      padding: 1rem;
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-tertiary-container);
      color: var(--mat-sys-on-tertiary-container);
    }
    p {
      margin: 0;
      max-inline-size: 60ch;
    }
  `,
})
export class BackendBanner {
  protected readonly status = inject(BackendStatus);
}
