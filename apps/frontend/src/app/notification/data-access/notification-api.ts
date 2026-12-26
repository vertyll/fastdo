import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiPaginatedResponse } from '../../shared/defs/api-response.defs';
import {
  NotificationDto,
  NotificationSettingsDto,
  UnreadCountDto,
  UpdateNotificationSettingsDto,
} from '../defs/notification.defs';
import { HttpApi } from '../../shared/services/http-api';

const NOTIFICATIONS = '/notifications';

@Injectable({
  providedIn: 'root',
})
export class NotificationApi extends HttpApi {
  public getNotifications(offset = 0, limit = 20): Observable<ApiPaginatedResponse<NotificationDto>> {
    const params = new HttpParams().set('offset', offset).set('limit', limit);
    return this.http.get<ApiPaginatedResponse<NotificationDto>>(`${this.baseUrl}${NOTIFICATIONS}`, { params });
  }

  public getUnreadCount(): Observable<number> {
    return this.http
      .get<UnreadCountDto>(`${this.baseUrl}${NOTIFICATIONS}/unread-count`)
      .pipe(map(response => response.unread));
  }

  public markAsRead(ids: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${NOTIFICATIONS}/readings`, { notification_ids: ids });
  }

  public markAllAsRead(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${NOTIFICATIONS}/readings`, { all: true });
  }

  public dismiss(ids: string[]): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${NOTIFICATIONS}/dismissals`, { notification_ids: ids });
  }

  public dismissAll(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}${NOTIFICATIONS}/dismissals`, { all: true });
  }

  public getSettings(): Observable<NotificationSettingsDto> {
    return this.http.get<NotificationSettingsDto>(`${this.baseUrl}${NOTIFICATIONS}/settings`);
  }

  public updateSettings(
    settings: UpdateNotificationSettingsDto,
    version: number | null,
  ): Observable<NotificationSettingsDto> {
    return this.http.put<NotificationSettingsDto>(`${this.baseUrl}${NOTIFICATIONS}/settings`, settings, {
      headers: this.ifMatch(version),
    });
  }
}
