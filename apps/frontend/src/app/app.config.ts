import { provideHttpClient, withInterceptors, withXhr } from '@angular/common/http';
import {
  ApplicationConfig,
  computed,
  inject,
  provideAppInitializer,
  provideZonelessChangeDetection,
} from '@angular/core';
import {
  provideRouter,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
  withRouterConfig,
} from '@angular/router';
import { provideNgIconsConfig, withContentSecurityPolicy } from '@ng-icons/core';
import {
  provideMissingTranslationHandler,
  provideTranslateCompiler,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { provideUiLocale } from '@vertyll/ui/utilities';
import { routes } from './app.routes';
import { Auth } from './core/auth/auth';
import { AuthStore } from './core/auth/auth-store';
import { BackendCatalogueLoader } from './core/i18n/backend-catalogue-loader';
import { IcuMessageCompiler } from './core/i18n/icu-message-compiler';
import { initializeLanguage } from './core/i18n/language-initializer';
import { ReportingMissingTranslationHandler } from './core/i18n/reporting-missing-translation-handler';
import { authInterceptor } from './core/interceptors/auth-interceptor';
import { csrfInterceptor } from './core/interceptors/csrf-interceptor';
import { errorInterceptor } from './core/interceptors/error-interceptor';
import { languageInterceptor } from './core/interceptors/language-interceptor';
import { provideKeycloak } from './core/keycloak';
import { TranslatedTitleStrategy } from './core/strategies/translated-title-strategy';
import { FileImageSource } from './file/data-access/file-image-source';
import { NotificationWebSocket } from './notification/data-access/notification-websocket';
import { ImageSource } from './shared/services/image-source';
import { Language } from './shared/services/language';
import { uiTexts } from './core/ui-texts';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    // Fetch, the default, does not say how much of a file has been sent.
    provideHttpClient(
      withXhr(),
      withInterceptors([authInterceptor, errorInterceptor, csrfInterceptor, languageInterceptor]),
    ),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withRouterConfig({ paramsInheritanceStrategy: 'always' }),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    { provide: TitleStrategy, useExisting: TranslatedTitleStrategy },
    provideTranslateService(),
    provideTranslateLoader(BackendCatalogueLoader),
    provideTranslateCompiler(IcuMessageCompiler),
    provideMissingTranslationHandler(ReportingMissingTranslationHandler),
    provideAppInitializer(() => {
      initializeLanguage();
      const session$ = inject(Auth).loadSession();
      inject(NotificationWebSocket);
      return session$;
    }),
    provideKeycloak(() => inject(AuthStore).isLoggedIn),
    provideUiLocale(() => {
      const language = inject(Language);
      return computed(() => language.current());
    }),
    { provide: ImageSource, useExisting: FileImageSource },
    uiTexts,
    // Icons apply their SVG style through the DOM, as the Content Security Policy refuses style attributes.
    provideNgIconsConfig({}, withContentSecurityPolicy()),
  ],
};
