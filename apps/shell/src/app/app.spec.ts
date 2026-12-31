import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { BackendStatus, type BackendState } from './backend-status/backend-status';

@Component({ template: '' })
class EmptyPage {}

const routes = [
  { path: 'notes', component: EmptyPage },
  { path: '**', component: EmptyPage },
];

describe('App', () => {
  it('marks the current section in the navigation', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/notes');
    await fixture.whenStable();

    const links = [...fixture.nativeElement.querySelectorAll('nav a')] as HTMLElement[];
    expect(links.map((link) => link.textContent?.trim())).toEqual(['Notes', 'Practice', 'Tracker']);
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual(['page', null, null]);
    TestBed.inject(HttpTestingController).expectOne('/api/system/wake');
  });

  it('offers a retry when the server did not start', async () => {
    const backend = { state: signal<BackendState>('unreachable'), connect: vi.fn() };
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), { provide: BackendStatus, useValue: backend }],
    });
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();

    const banner = fixture.nativeElement.querySelector('[role=status]') as HTMLElement;
    expect(banner.textContent).toContain('The server did not start');
    banner.querySelector('button')?.click();
    expect(backend.connect).toHaveBeenCalledTimes(2);

    backend.state.set('starting');
    await fixture.whenStable();
    expect(banner.textContent).toContain('The server is starting');
  });
});
