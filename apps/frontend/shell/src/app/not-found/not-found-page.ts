import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { StatusMessage } from '@prepvault/frontend-ui';

@Component({
  selector: 'pv-not-found-page',
  imports: [MatButton, RouterLink, StatusMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Page not found</h1>
    <pv-status-message
      icon="search"
      heading="There is nothing at this address"
      text="The link may be old or mistyped."
    >
      <a matButton="filled" routerLink="/notes">Go to notes</a>
    </pv-status-message>
  `,
})
export class NotFoundPage {}
