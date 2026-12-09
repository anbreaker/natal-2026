import { Routes } from '@angular/router';

import { ROUTE_PATHS } from '@core/const/routes.const';

export const routes: Routes = [
  {
    path: ROUTE_PATHS.root,
    loadComponent: async () => (await import('@pages/home/home.page')).HomePageComponent,
  },
  {
    path: ROUTE_PATHS.notFound,
    redirectTo: ROUTE_PATHS.root,
  },
];
