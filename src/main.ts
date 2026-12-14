import { bootstrapApplication } from '@angular/platform-browser';

import { loadWebAnalytics } from '@core/utils/web-analytics';
import { environment } from '@environments/environment';

import { AppComponent } from './app/app';
import { appConfig } from './app/app.config';

import './styles/styles.css';

if (environment.production) loadWebAnalytics(document);

bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => console.error(error));
