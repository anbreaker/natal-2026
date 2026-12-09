import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { ROUTE_PATHS } from '@core/const/routes.const';
import { AccessStore } from '@features/access/store/access.store';

export const greetingGuard: CanActivateFn = () =>
  inject(AccessStore).isUnlocked() || inject(Router).createUrlTree(['/', ROUTE_PATHS.root]);
