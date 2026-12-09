import { Routes } from '@angular/router';

import { ROUTE_PATHS } from '@core/const/routes.const';
import { greetingGuard } from '@features/access/guards/greeting.guard';

export const routes: Routes = [
  {
    path: ROUTE_PATHS.root,
    pathMatch: 'full',
    loadComponent: async () => (await import('@pages/access/access.page')).AccessPageComponent,
  },
  {
    path: ROUTE_PATHS.greeting,
    canActivate: [greetingGuard],
    loadComponent: async () =>
      (await import('@pages/greeting/greeting.page')).GreetingPageComponent,
  },
  {
    path: ROUTE_PATHS.notFound,
    redirectTo: ROUTE_PATHS.root,
  },
];
