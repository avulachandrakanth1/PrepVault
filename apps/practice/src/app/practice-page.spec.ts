import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TestBed } from '@angular/core/testing';
import { routes } from './practice.routes';

describe('practice routes', () => {
  it('show the practice page at the root address', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create('/');

    const page = harness.routeNativeElement;
    expect(page?.querySelector('h1')?.textContent).toBe('Practice');
    expect(page?.querySelector('h2')?.textContent).toBe('No questions yet');
  });
});
