import { Component } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { routes } from './app/practice.routes';

@Component({ selector: 'pv-root', imports: [RouterOutlet], template: '<router-outlet />' })
class StandaloneRoot {}

bootstrapApplication(StandaloneRoot, { providers: [provideRouter(routes)] }).catch(
  (error: unknown) => console.error(error),
);
