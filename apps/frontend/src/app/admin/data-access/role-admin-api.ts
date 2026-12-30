import { HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiCountedResponse, PageParams, WITH_TOTAL } from '../../shared/api-response';
import { HttpApi } from '../../shared/services/http-api';
import { AdminUser } from '../admin-user';
import { CreateRolePayload, PermissionModule, Role, RoleScope, UpdateRolePayload } from '../role';

@Injectable({
  providedIn: 'root',
})
export class RoleAdminApi extends HttpApi {
  public getRoles(scope?: RoleScope): Observable<Role[]> {
    const params = scope ? new HttpParams().set('scope', scope) : undefined;
    return this.listOf('/roles', params);
  }

  public getPermissionModules(): Observable<PermissionModule[]> {
    return this.listOf('/permissions/modules');
  }

  public createRole(payload: CreateRolePayload): Observable<Role> {
    return this.http.post<Role>(`${this.baseUrl}/roles`, payload);
  }

  public updateRole(name: string, payload: UpdateRolePayload, version: number | null): Observable<Role> {
    return this.http.put<Role>(`${this.baseUrl}/roles/${encodeURIComponent(name)}`, payload, {
      headers: this.ifMatch(version),
    });
  }

  public deleteRole(name: string): Observable<void> {
    return this.http.delete(`${this.baseUrl}/roles/${encodeURIComponent(name)}`).pipe(map(() => undefined));
  }

  public getUsers(page: PageParams, q?: string): Observable<ApiCountedResponse<AdminUser>> {
    let params = new HttpParams({ fromObject: { ...page } });
    if (q) {
      params = params.set('q', q);
    }
    return this.http.get<ApiCountedResponse<AdminUser>>(`${this.baseUrl}/users`, { headers: WITH_TOTAL, params });
  }

  public assignRole(userId: string, roleName: string, version: number | null): Observable<void> {
    return this.http
      .put(
        `${this.baseUrl}/users/${userId}/roles/${encodeURIComponent(roleName)}`,
        {},
        { headers: this.ifMatch(version) },
      )
      .pipe(map(() => undefined));
  }

  public removeRole(userId: string, roleName: string, version: number | null): Observable<void> {
    return this.http
      .delete(`${this.baseUrl}/users/${userId}/roles/${encodeURIComponent(roleName)}`, {
        headers: this.ifMatch(version),
      })
      .pipe(map(() => undefined));
  }
}
