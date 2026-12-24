import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Messages } from '../../shared/services/messages';
import { KeycloakPages } from '../keycloak';
import { errorInterceptor } from './error-interceptor';

describe('errorInterceptor', () => {
  const messages = { error: vi.fn() };

  beforeEach(() => {
    messages.error.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: Messages, useValue: messages },
        { provide: KeycloakPages, useValue: { signIn: vi.fn() } },
      ],
    });
  });

  function refuse(body: object | null, status: number): void {
    TestBed.inject(HttpClient)
      .post('/tasks', {})
      .subscribe({ error: () => {} });
    TestBed.inject(HttpTestingController).expectOne('/tasks').flush(body, { status, statusText: 'Refused' });
  }

  it('says what the server refused', () => {
    refuse({ code: 'task.not_found', params: { taskId: '1' } }, 404);

    expect(messages.error).toHaveBeenCalledWith('task.not_found', { taskId: '1' });
  });

  it('says so for refused fields too, which may have no place on the page', () => {
    refuse({ code: 'common.validation_failed', fields: { name: 'validation.task.name_too_long' } }, 400);

    expect(messages.error).toHaveBeenCalledWith('common.validation_failed', {});
  });

  it('leaves a session that ended to the sign-in', () => {
    refuse(null, 401);

    expect(messages.error).not.toHaveBeenCalled();
  });
});
