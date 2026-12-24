import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, OperatorFunction, catchError, map, of, tap } from 'rxjs';
import { AuthStore } from '../../core/auth/auth-store';
import {
  NotificationDto,
  NotificationSettingsDto,
  NotificationWsEvent,
  UpdateNotificationSettingsDto,
} from '../defs/notification.defs';
import { NotificationApi } from './notification-api';
import { NotificationWebSocket } from './notification-websocket';

/** A failed call is reported by the error interceptor; the list stays as it is. */
function ignoreFailure<T>(): OperatorFunction<T, T | null> {
  return catchError(() => of(null));
}

@Injectable({
  providedIn: 'root',
})
export class NotificationState {
  private readonly notificationApiService = inject(NotificationApi);
  private readonly authStateService = inject(AuthStore);
  private readonly webSocketService = inject(NotificationWebSocket);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _notifications = signal<NotificationDto[]>([]);
  private readonly _settings = signal<NotificationSettingsDto | null>(null);
  private readonly _unreadCount = signal<number>(0);
  private readonly _settingsFailed = signal(false);

  public readonly notifications = this._notifications.asReadonly();
  public readonly settings = this._settings.asReadonly();
  public readonly unreadCount = this._unreadCount.asReadonly();
  public readonly settingsFailed = this._settingsFailed.asReadonly();
  public readonly webSocketConnected = computed(() => this.webSocketService.connectionStatus() === 'connected');

  constructor() {
    effect(() => (this.authStateService.isLoggedIn() ? this.load() : this.resetState()));

    this.webSocketService.events$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => this.handleWsEvent(event));
  }

  public markAsRead(id: string): Observable<number | null> {
    return this.notificationApiService.markAsRead([id]).pipe(
      tap(() => {
        this.updateNotifications(n => (n.id === id ? { ...n, isRead: true } : n));
        this.refreshUnreadCount();
      }),
      ignoreFailure(),
    );
  }

  public markAllAsRead(): Observable<number | null> {
    return this.notificationApiService.markAllAsRead().pipe(
      tap(() => {
        this.updateNotifications(n => ({ ...n, isRead: true }));
        this._unreadCount.set(0);
      }),
      ignoreFailure(),
    );
  }

  public dismiss(id: string): Observable<number | null> {
    return this.notificationApiService.dismiss([id]).pipe(
      tap(() => {
        this._notifications.update(current => current.filter(n => n.id !== id));
        this.refreshUnreadCount();
      }),
      ignoreFailure(),
    );
  }

  public dismissAll(): Observable<number | null> {
    return this.notificationApiService.dismissAll().pipe(
      tap(() => {
        this._notifications.set([]);
        this._unreadCount.set(0);
      }),
      ignoreFailure(),
    );
  }

  public updateSettings(settings: UpdateNotificationSettingsDto): Observable<NotificationSettingsDto> {
    return this.notificationApiService
      .updateSettings(settings, this._settings()?.version ?? null)
      .pipe(tap(updated => this._settings.set(updated)));
  }

  public refreshNotifications(): void {
    if (this.authStateService.isLoggedIn()) {
      this.loadNotifications().subscribe();
    }
  }

  public reloadSettings(): void {
    this._settingsFailed.set(false);
    this.loadSettings().subscribe();
  }

  private load(): void {
    this.loadNotifications().subscribe();
    this.loadSettings().subscribe();
    this.refreshUnreadCount();
  }

  private handleWsEvent(event: NotificationWsEvent): void {
    switch (event.type) {
      case 'notification-received':
        if (event.notification) {
          this.prepend(event.notification);
        }
        return;
      case 'unread-count':
        if (event.unread !== undefined) {
          this._unreadCount.set(event.unread);
        }
        return;
      case 'connected':
        this.refreshNotifications();
        this.refreshUnreadCount();
        return;
      case 'disconnected':
        return;
    }
  }

  private prepend(notification: NotificationDto): void {
    this._notifications.update(current =>
      current.some(n => n.id === notification.id) ? current : [notification, ...current],
    );
  }

  private refreshUnreadCount(): void {
    if (!this.authStateService.isLoggedIn()) {
      return;
    }
    this.notificationApiService
      .getUnreadCount()
      .pipe(catchError(() => of(this._unreadCount())))
      .subscribe(unread => this._unreadCount.set(unread));
  }

  private updateNotifications(mapper: (n: NotificationDto) => NotificationDto): void {
    this._notifications.update(current => current.map(mapper));
  }

  private resetState(): void {
    this._notifications.set([]);
    this._settings.set(null);
    this._unreadCount.set(0);
  }

  private loadNotifications(): Observable<NotificationDto[]> {
    if (!this.authStateService.isLoggedIn()) {
      return of([]);
    }

    return this.notificationApiService.getNotifications().pipe(
      map(page => page.items),
      catchError(() => of([])),
      tap(notifications => this._notifications.set(notifications)),
    );
  }

  private loadSettings(): Observable<NotificationSettingsDto | null> {
    if (!this.authStateService.isLoggedIn()) {
      return of(null);
    }

    return this.notificationApiService.getSettings().pipe(
      catchError(() => {
        this._settingsFailed.set(true);
        return of(null);
      }),
      tap(settings => this._settings.set(settings)),
    );
  }
}
