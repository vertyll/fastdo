import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { noop } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Messages } from '../../shared/services/messages';
import { AuthStore } from '../auth/auth-store';
import { KeycloakPages } from '../keycloak';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  const messages = { error: vi.fn() };
  const keycloakPages = { signIn: vi.fn() };

  beforeEach(() => {
    messages.error.mockReset();
    keycloakPages.signIn.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: Messages, useValue: messages },
        { provide: KeycloakPages, useValue: keycloakPages },
      ],
    });
  });

  function refuse(body: object | null, status: number): void {
    TestBed.inject(HttpClient).post('/tasks', {}).subscribe({ error: noop });
    TestBed.inject(HttpTestingController).expectOne('/tasks').flush(body, { status, statusText: 'Refused' });
  }

  it('says what the server refused', () => {
    refuse({ code: 'task.notFound', params: { taskId: '1' } }, 404);

    expect(messages.error).toHaveBeenCalledWith('task.notFound', { taskId: '1' });
  });

  it('says so for refused fields too, which may have no place on the page', () => {
    refuse({ code: 'common.validationFailed', fields: { name: 'validation.task.nameTooLong' } }, 400);

    expect(messages.error).toHaveBeenCalledWith('common.validationFailed', {});
  });

  it('says nothing of a call refused to a reader who is not signed in', () => {
    refuse(null, 401);

    expect(messages.error).not.toHaveBeenCalled();
    expect(keycloakPages.signIn).not.toHaveBeenCalled();
  });

  describe('for a signed-in reader refused with 401', () => {
    const session = { user: { id: '1', email: 'reader@test.local' }, roles: [] };

    beforeEach(() => TestBed.inject(AuthStore).setSession(session));

    function askedForSession(): TestRequest {
      return TestBed.inject(HttpTestingController).expectOne(`${environment.apiUrl}/auth/session`);
    }

    it('signs in again once the session has ended', () => {
      refuse(null, 401);
      askedForSession().flush(null, { status: 204, statusText: 'No Content' });

      expect(keycloakPages.signIn).toHaveBeenCalledOnce();
      expect(messages.error).not.toHaveBeenCalled();
    });

    it('does not sign in again while the session stands, as a new sign-in would be refused too', () => {
      refuse({ code: 'common.notAuthenticated' }, 401);
      askedForSession().flush(session);

      expect(keycloakPages.signIn).not.toHaveBeenCalled();
      expect(messages.error).toHaveBeenCalledWith('interface.errors.unexpected', {});
      expect(TestBed.inject(AuthStore).isLoggedIn()).toBe(true);
    });

    it('asks once for calls refused together, and signs in once', () => {
      const http = TestBed.inject(HttpClient);
      http.get('/tasks').subscribe({ error: noop });
      http.get('/projects').subscribe({ error: noop });
      const backend = TestBed.inject(HttpTestingController);
      backend.expectOne('/tasks').flush(null, { status: 401, statusText: 'Unauthorized' });
      backend.expectOne('/projects').flush(null, { status: 401, statusText: 'Unauthorized' });
      askedForSession().flush(null, { status: 204, statusText: 'No Content' });

      expect(keycloakPages.signIn).toHaveBeenCalledOnce();
    });

    it('stays signed in when the gateway cannot say whether the session stands', () => {
      refuse(null, 401);
      askedForSession().flush(null, { status: 503, statusText: 'Service Unavailable' });

      expect(keycloakPages.signIn).not.toHaveBeenCalled();
      expect(messages.error).toHaveBeenCalledOnce();
      expect(TestBed.inject(AuthStore).isLoggedIn()).toBe(true);
    });
  });
});
