import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { ProjectType } from '../project-type';

@Injectable({
  providedIn: 'root',
})
export class ProjectTypeApi extends HttpApi {
  public getAll(): Observable<ProjectType[]> {
    return this.listOf('/project-types');
  }
}
