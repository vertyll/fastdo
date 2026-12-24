import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectRole } from '../defs/project.defs';

@Injectable({
  providedIn: 'root',
})
export class ProjectRoleApi extends HttpApi {
  public getAll(): Observable<ProjectRole[]> {
    return this.http.get<ProjectRole[]>(`${this.baseUrl}/project-roles`);
  }
}
