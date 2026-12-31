import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { BackendBanner } from './backend-status/backend-banner';
import { BackendStatus } from './backend-status/backend-status';
import { Navigation } from './navigation/navigation';

@Component({
  selector: 'pv-root',
  imports: [BackendBanner, Navigation, RouterLink, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  constructor() {
    void inject(BackendStatus).connect();
  }

  /** A plain #main link would leave the page, because <base href="/"> changes what it points to. */
  protected skipToContent(event: Event, main: HTMLElement): void {
    event.preventDefault();
    main.focus();
  }
}
