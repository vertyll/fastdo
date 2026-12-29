import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiPaginatedResponse } from '../../shared/api-response';
import {
  NotificationDto,
  NotificationSettingsDto,
  UnreadCountDto,
  UpdateNotificationSettingsDto,
} from '../notification';
import { HttpApi } from '../../shared/services/http-api';

const NOTIFICATIONS = '/notifications';

@Injectable({
  providedIn: 'root',
})
export class NotificationApi extends HttpApi {
  public getNotifications(): Observable<ApiPaginatedResponse<NotificationDto>> {
    return this.http.get<ApiPaginatedResponse<NotificationDto>>(`${this.baseUrl}${NOTIFICATIONS}`);
  }

  /** The page a link of another one leads to. */
  public getLinked(link: string): Observable<ApiPaginatedResponse<NotificationDto>> {
    return this.http.get<ApiPaginatedResponse<NotificationDto>>(link);
  }

  public getUnreadCount(): Observable<number> {
    return this.http
      .get<UnreadCountDto>(`${this.baseUrl}${NOTIFICATIONS}/unread-count`)
      .pipe(map(response => response.unread));
  }

  public markAsRead(ids: string[]): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${NOTIFICATIONS}/readings`, { notification_ids: ids });
  }

  public markAllAsRead(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${NOTIFICATIONS}/readings`, { all: true });
  }

  public dismiss(ids: string[]): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${NOTIFICATIONS}/dismissals`, { notification_ids: ids });
  }

  public dismissAll(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}${NOTIFICATIONS}/dismissals`, { all: true });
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
