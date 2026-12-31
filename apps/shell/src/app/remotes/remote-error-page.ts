import { ChangeDetectionStrategy, Component, DOCUMENT, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { StatusMessage } from '@prepvault/web-ui';

@Component({
  selector: 'pv-remote-error-page',
  imports: [MatButton, StatusMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>This section could not load</h1>
    <pv-status-message
      icon="offline"
      heading="Something interrupted the download"
      text="Check your internet connection, then try again. The other sections may still work."
    >
      <button matButton="filled" type="button" (click)="retry()">Try again</button>
    </pv-status-message>
  `,
})
export class RemoteErrorPage {
  private readonly document = inject(DOCUMENT);

  /** Browsers remember a failed module import, so only a page reload really tries again. */
  protected retry(): void {
    this.document.location.reload();
  }
}
