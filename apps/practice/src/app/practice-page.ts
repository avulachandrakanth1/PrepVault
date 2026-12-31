import { ChangeDetectionStrategy, Component } from '@angular/core';
import { StatusMessage } from '@prepvault/web-ui';

@Component({
  selector: 'pv-practice-page',
  imports: [StatusMessage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Practice</h1>
    <pv-status-message
      icon="practice"
      heading="No questions yet"
      text="Your question bank, flashcards and mock interviews will be kept here. They are coming soon."
    />
  `,
})
export class PracticePage {}
