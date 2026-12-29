export enum ProjectTypeCodeEnum {
  TICKETS = 'TICKETS',
  BACKLOG = 'BACKLOG',
}

export interface ProjectType {
  id: string;
  code: ProjectTypeCodeEnum;
  name: string;
  language: string;
  description: string | null;
  is_active: boolean;
  version: number | null;
}
