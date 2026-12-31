import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from './tracker.routes';

describe('tracker routes', () => {
  it('show the tracker page at the root address', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');

    const page = harness.routeNativeElement;
    expect(page?.querySelector('h1')?.textContent).toBe('Tracker');
    expect(page?.querySelector('h2')?.textContent).toBe('Nothing to track yet');
  });
});
