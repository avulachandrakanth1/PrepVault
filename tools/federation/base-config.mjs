import {
  fromPackageJson,
  mappingsFromWorkspace,
  withNativeFederation,
} from '@angular-architects/native-federation/config';

/** Only browser packages. The root package.json also lists server packages such as express. */
const FRAMEWORK_PACKAGES = [
  '@angular/common',
  '@angular/core',
  '@angular/forms',
  '@angular/platform-browser',
  '@angular/router',
];
const BROWSER_PACKAGES = [
  ...FRAMEWORK_PACKAGES,
  '@angular/cdk',
  '@angular/material',
  'rxjs',
  'tslib',
];

/**
 * Every frontend app uses this same sharing setup. If they shared different packages, the page could
 * end up with two copies of Angular, and then services would no longer be real singletons.
 */
export function createFederationConfig({ name, exposes }) {
  return withNativeFederation({
    name,
    exposes,
    shared: fromPackageJson()
      .only(BROWSER_PACKAGES)
      // Publish every entry point, so all apps agree on one complete copy of the framework.
      .patch(FRAMEWORK_PACKAGES, { includeSecondaries: { keepAll: true } }),
    sharedMappings: mappingsFromWorkspace({ singleton: true }).only(['@prepvault/frontend-ui']),
    skip: ['rxjs/ajax', 'rxjs/fetch', 'rxjs/testing', 'rxjs/webSocket'],
    features: { denseChunking: true, denseExternals: true },
  });
}
