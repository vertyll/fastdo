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
  public getNotifications(page = 0, size = 20): Observable<ApiPaginatedResponse<NotificationDto>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiPaginatedResponse<NotificationDto>>(`${this.baseUrl}${NOTIFICATIONS}`, { params });
  }

  public getUnreadCount(): Observable<number> {
    return this.http
      .get<UnreadCountDto>(`${this.baseUrl}${NOTIFICATIONS}/unread-count`)
      .pipe(map(response => response.unread));
  }

  public markAsRead(ids: string[]): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}${NOTIFICATIONS}/mark-read`, { notificationIds: ids });
  }

  public markAllAsRead(): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}${NOTIFICATIONS}/mark-all-read`, {});
  }

  public dismiss(ids: string[]): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}${NOTIFICATIONS}/dismiss`, { notificationIds: ids });
  }

  public dismissAll(): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}${NOTIFICATIONS}/dismiss-all`, {});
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
