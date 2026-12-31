import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Icon, type IconName } from './icon';

/** One consistent look for "nothing here yet" and "something failed". Buttons go inside the tag. */
@Component({
  selector: 'pv-status-message',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pv-icon [name]="icon()" />
    <h2>{{ heading() }}</h2>
    <p>{{ text() }}</p>
    <ng-content />
  `,
  styles: `
    :host {
      display: grid;
      justify-items: start;
      gap: 0.5rem;
      max-inline-size: 34rem;
      padding: 1.5rem;
      border: 1px solid var(--mat-sys-outline-variant);
      border-radius: var(--mat-sys-corner-medium);
      background: var(--mat-sys-surface-container-lowest);
    }
    pv-icon {
      inline-size: 2rem;
      block-size: 2rem;
      color: var(--mat-sys-primary);
    }
    h2 {
      margin: 0.25rem 0 0;
      font: var(--mat-sys-title-large);
    }
    p {
      margin: 0 0 0.5rem;
      color: var(--mat-sys-on-surface-variant);
    }
  `,
})
export class StatusMessage {
  readonly icon = input.required<IconName>();
  readonly heading = input.required<string>();
  readonly text = input.required<string>();
}
