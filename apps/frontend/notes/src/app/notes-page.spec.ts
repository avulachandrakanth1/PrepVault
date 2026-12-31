import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from './notes.routes';

describe('notes routes', () => {
  it('show the notes page at the root address', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');

    const page = harness.routeNativeElement;
    expect(page?.querySelector('h1')?.textContent).toBe('Notes');
    expect(page?.querySelector('h2')?.textContent).toBe('No notes yet');
  });
});
