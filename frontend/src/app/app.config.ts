import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { PORTFOLIO_API_URL } from './config/api';
import { API_URL } from './services/portfolio-api';
import { PortfolioTitle } from './services/portfolio-title';
import { PROJECTS_API_URL } from './services/project';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(),
    { provide: API_URL, useValue: PORTFOLIO_API_URL },
    { provide: PROJECTS_API_URL, useValue: PORTFOLIO_API_URL && PORTFOLIO_API_URL + '/projects' },
    { provide: TitleStrategy, useClass: PortfolioTitle },
    provideRouter(routes, withInMemoryScrolling({
      anchorScrolling: 'enabled',
      scrollPositionRestoration: 'enabled',
    })),
    provideClientHydration(withEventReplay()),
  ],
};
