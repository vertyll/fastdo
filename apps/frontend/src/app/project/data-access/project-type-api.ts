import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectType } from '../defs/project.defs';

@Injectable({
  providedIn: 'root',
})
export class ProjectTypeApi extends HttpApi {
  public getAll(): Observable<ProjectType[]> {
    return this.http.get<ProjectType[]>(`${this.baseUrl}/project-types`);
  }
}
