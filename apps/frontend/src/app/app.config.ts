import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideNgIconsConfig, withContentSecurityPolicy } from '@ng-icons/core';
import { ApplicationConfig, inject, provideAppInitializer, provideZonelessChangeDetection } from '@angular/core';
import { provideRouter, TitleStrategy, withComponentInputBinding } from '@angular/router';
import {
  provideMissingTranslationHandler,
  provideTranslateCompiler,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { IcuMessageCompiler } from './core/i18n/icu-message.compiler';
import { ReportingMissingTranslationHandler } from './core/i18n/reporting-missing-translation.handler';
import { provideStore } from '@ngxs/store';
import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { csrfInterceptor } from './core/interceptors/csrf.interceptor';
import { initializeLanguage } from './core/i18n/language.initializer';
import { provideKeycloak } from './core/keycloak';
import { errorInterceptor } from './core/interceptors/error.interceptor';
import { languageInterceptor } from './core/interceptors/language.interceptor';
import { BackendCatalogueLoader } from './core/i18n/backend-catalogue.loader';
import { TranslatedTitleStrategy } from './core/strategies/translated-title.strategy';
import { ngxsConfig } from './ngxs.config';
import { FiltersState } from './shared/store/filter/filter.state';
import { AuthService } from './core/auth/auth.service';
import { AuthStateService } from './core/auth/auth.state.service';
import { NotificationWebSocketService } from './notification/data-access/notification-websocket.service';
import { ThemeService } from './shared/services/theme.service';
import { ImageSource } from './shared/services/image-source';
import { FileImageSource } from './file/data-access/file-image.source';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideNativeDateAdapter } from '@angular/material/core';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor, csrfInterceptor, languageInterceptor])),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    provideStore([FiltersState], ngxsConfig),
    provideTranslateService(),
    provideTranslateLoader(BackendCatalogueLoader),
    provideTranslateCompiler(IcuMessageCompiler),
    provideMissingTranslationHandler(ReportingMissingTranslationHandler),
    provideAppInitializer(() => {
      initializeLanguage();
      const session$ = inject(AuthService).loadSession();
      inject(NotificationWebSocketService);
      inject(ThemeService);
      return session$;
    }),
    provideKeycloak(() => inject(AuthStateService).isLoggedIn),
    { provide: ImageSource, useExisting: FileImageSource },
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: {
        subscriptSizing: 'dynamic',
      },
    },
    provideNativeDateAdapter(),
    // Icons apply their SVG style through the DOM, as the Content Security Policy refuses style attributes.
    provideNgIconsConfig({}, withContentSecurityPolicy()),
  ],
};
